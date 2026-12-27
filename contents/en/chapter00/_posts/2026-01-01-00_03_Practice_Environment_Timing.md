---
layout: post
title: "Practice environment: gcc, OpenMP, CUDA, MPI, timing"
chapter: '00'
order: 3
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "How to compile with proper optimization flags and measure wall-clock time without being fooled by CPU time or dead-code elimination."
---

A classic benchmarking mistake: using C's `clock()` and watching a 4-thread program appear **4x slower** than 1 thread! `clock()` sums CPU time across all cores rather than measuring wall-clock elapsed time. A second pitfall is omitting `-O3`, inflating speedup against an unoptimized serial baseline.

## Core Idea of the Solution

**Core solution idea:** Follow a strict 3-step benchmarking discipline:

1. Compile with `-O3 -march=native` (plus `-fopenmp` for OpenMP).
2. Measure wall-clock time (`omp_get_wtime()`, `std::chrono::steady_clock`, `cudaEventRecord`, `MPI_Wtime()`).
3. Run a warm-up pass, take the median of 5–10 trials, and print a checksum so the compiler cannot optimize away the loop.

![Compilers and wall-clock timers across parallel platforms]({{ site.baseurl }}/public/images/diagrams/svg/00_03_parallel_toolchain.svg)
*Compilers and wall-clock timers across parallel platforms*

<div class="textbook-statement" markdown="1">
**Honest Speedup Rule.** $S_P = T_1^{\text{best}} / T_P$, where $T_1^{\text{best}}$ is the wall-clock time of the best `-O3`-optimized serial implementation.
</div>

```bash
# OpenMP trên CPU
g++ -O3 -march=native -fopenmp main.cpp -o app && OMP_NUM_THREADS=4 ./app
# CUDA trên GPU
nvcc -O3 kernel.cu -o gpu_app && ./gpu_app
# MPI trên cụm hoặc đa tiến trình cục bộ
mpicc -O3 mpi_sum.c -o mpi_app && mpirun -np 4 ./mpi_app
```

## Concrete Numbers Walkthrough

If 4 threads run in parallel for $2.5\text{ s}$ of wall-clock time, `omp_get_wtime()` reports $2.5\text{ s}$, whereas `clock()` reports roughly $4 \times 2.5 = 10.0\text{ s}$.

## Self-Check Exercises

1. Why must you call `cudaDeviceSynchronize()` before stopping a CPU timer around a CUDA kernel?
2. Why should you print the final accumulator `sum` after the timed loop?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. CUDA kernel launches are asynchronous; the CPU returns immediately before the GPU finishes.
2. Without observing `sum`, `-O3` may eliminate the entire loop as dead code, reporting $0\text{ ms}$.

</details>
