---
layout: post
title: "Capstone Projects and University Exam Review"
chapter: '14'
order: 4
lang: en
categories: [chapter14]
lesson_type: required
excerpt: "A unified decision map for selecting parallel architectures, four capstone project blueprints, and conceptual final-exam problems."
---

## Parallel Architecture Decision Map & Final Exam Review

Choosing the right parallel paradigm—OpenMP/SIMD for single-node CPUs, CUDA/Triton for dense accelerators, MPI/NCCL for distributed clusters—and diagnosing Roofline bottlenecks is the core skill of parallel systems engineering.

![Parallel Systems Decision Map]({{ site.baseurl }}/public/images/diagrams/svg/14_04_parallel_decision_map.svg)

## Sample Final Exam (90 Minutes)

1. **Amdahl & Roofline**: A program has 4% serial work on a 32-core node (2 TFLOP/s peak, 250 GB/s RAM). Find $S(32)$, $S(\infty)$, and the ceiling GFLOP/s for a kernel doing 4 FLOPs per 16 bytes.
   <details><summary>Suggested solution</summary>
   $S(32) \approx 14.29\times$, $S(\infty) = 25\times$; $I = 0.25 < I^* = 8.0$ (Memory-Bound), ceiling $= 62.5\text{ GFLOP/s}$.
   </details>

2. **OpenMP Race & False Sharing**: Fix `double hist[4]={0}; #pragma omp parallel for for(...) hist[bin(a[i])] += a[i];`.
   <details><summary>Suggested solution</summary>
   Has both a Data Race and False Sharing (32B fits in 1 cache line); fix with `#pragma omp parallel for reduction(+:hist[:4])`.
   </details>

3. **CUDA Bank Conflicts & Tiling**: Explain why `tile[32][33]` eliminates 32-way bank conflicts and how `TILE=32` changes GEMM Arithmetic Intensity.
   <details><summary>Suggested solution</summary>
   $(33r+c) \bmod 32 = (r+c) \bmod 32$ maps column reads to 32 distinct banks; Tiled GEMM boosts AI 32× from $0.25$ to $8.0\text{ FLOP/B}$.
   </details>

4. **Ring-AllReduce & 3D LLM Parallelism**: Derive the $2\frac{P-1}{P}N$ per-GPU Ring-AllReduce volume and map DP/TP/PP onto NVLink vs. InfiniBand.
   <details><summary>Suggested solution</summary>
   Reduce-Scatter + AllGather each send $(P-1) \cdot (N/P)$ bytes; TP stays intra-node on NVLink, PP spans nodes on InfiniBand, and FSDP/DP shards optimizer state across replicas.
   </details>
