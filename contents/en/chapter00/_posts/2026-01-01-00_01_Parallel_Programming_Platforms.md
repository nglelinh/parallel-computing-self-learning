---
layout: post
title: "Parallel programming and platforms"
chapter: '00'
order: 1
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "Single-core limits and how parallel platforms decompose work across multicore CPUs, GPUs, and clusters."
---

## Landscape of Parallel Programming Platforms

A traditional serial program utilizes only **one CPU core**, leaving 75–99% of modern hardware idle. Choosing the right parallel platform depends directly on the **memory architecture** and **problem scale**:

![Serial execution on 1 core versus parallel execution across 4 cores]({{ site.baseurl }}/public/images/diagrams/svg/00_01_serial_vs_parallel.svg)

| Platform / API | Target Hardware | Memory Model | Typical Scale | Best-Fit Workloads |
|---|---|---|---|---|
| **`std::thread` / Pthreads** | Multi-core CPU (1 node) | Shared RAM | 2–128 threads | Network servers, custom queues, fine-grained concurrency |
| **OpenMP** | Multi-core CPU + SIMD | Shared RAM + Vector lanes | 2–256 threads | Scientific loops parallelized with `#pragma omp` directives |
| **CUDA C++ / Triton** | GPUs (NVIDIA / AMD HIP) | High-BW HBM + Shared Mem | $10^4$–$10^7$ threads | GEMM, Deep Learning, image/signal processing, dense physics |
| **MPI (OpenMPI / MPICH)** | Multi-node Clusters | Distributed (Message Passing) | 2–$10^5$ ranks | Climate simulation, CFD, multi-node distributed AI |

## Foster's PCAM Design Methodology

1. **Partitioning**: Decompose into fine tasks via **Domain Decomposition** (splitting data) or **Functional Decomposition** (splitting pipeline stages).
2. **Communication**: Identify required data exchanges (e.g., halo cells or partial sums) and minimize cross-boundary traffic.
3. **Agglomeration**: Group overly fine tasks into coarser chunks so thread/communication overhead stays negligible.
4. **Mapping**: Place tasks onto cores, SMs, or cluster nodes for balanced load and strong memory locality.

## Core Metrics

- **Wall-clock time ($T_p$)**: Real elapsed time on $p$ processors (always compared against the *best* serial baseline $T_1$).
- **Speedup**: $S(p) = T_1 / T_p$.
- **Efficiency**: $E(p) = S(p) / p \in (0, 1]$.

## Common Pitfalls

- **Parallelizing tiny workloads**: Thread launch or PCIe transfer overhead dwarfs computation for small arrays.
- **Unprotected shared writes**: Updating a shared `sum` concurrently without privatization or reduction creates non-deterministic Data Races.

## Exercises

1. **Platform selection**: Pick the best platform (`OpenMP`, `CUDA`, `MPI`, or `std::thread`) for: (a) 5,000 concurrent WebSocket connections; (b) $8192 \times 8192$ dense matrix multiply; (c) 64-node weather simulation exceeding single-node RAM.
   <details><summary>Suggested solution</summary>
   (a) `std::thread` / async event loop; (b) `CUDA`; (c) `MPI` (hybrid with OpenMP/CUDA per node).
   </details>

2. **Speedup & Efficiency**: If $T_1 = 24.0\text{ s}$ and $T_8 = 4.0\text{ s}$, find $S(8)$ and $E(8)$.
   <details><summary>Suggested solution</summary>
   $S(8) = 6.0\times$, $E(8) = 6.0 / 8 = 75\%$.
   </details>

3. **Eliminating a Data Race**: Why is `parallel_for i: total += A[i]` broken, and how do you fix it cleanly?
   <details><summary>Suggested solution</summary>
   Concurrent read-modify-write causes lost updates. Privatize into per-thread `local_sum` and reduce once at the end (e.g., OpenMP `reduction(+:total)`).
   </details>
