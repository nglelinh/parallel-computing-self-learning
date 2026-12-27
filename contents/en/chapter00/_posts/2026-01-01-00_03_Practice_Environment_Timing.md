---
layout: post
title: "Practice environment: gcc, OpenMP, CUDA, MPI, timing"
chapter: '00'
order: 4
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "How to compile with proper optimization flags and measure wall-clock time without being fooled by CPU time or dead-code elimination."
---

## Standard Parallel Compilers & Release Flags

Never benchmark `-O0` debug builds: disabled register allocation and vectorization produce misleading speedups.

![Compilers and wall-clock timers across parallel platforms]({{ site.baseurl }}/public/images/diagrams/svg/00_03_parallel_toolchain.svg)

| Platform | Release Compile Command | Wall-Clock Timer |
|---|---|---|
| **C++ / `std::thread`** | `g++ -O3 -march=native -pthread app.cpp -o app` | `std::chrono::steady_clock::now()` |
| **OpenMP** | `g++ -O3 -march=native -fopenmp app.cpp -o app` | `omp_get_wtime()` |
| **CUDA C++** | `nvcc -O3 -arch=sm_80 app.cu -o app` | `cudaEventElapsedTime(&ms, start, stop)` |
| **MPI** | `mpicxx -O3 -march=native app.cpp -o app` | `MPI_Wtime()` (after `MPI_Barrier`) |

## Wall-Clock Time vs. CPU Time

`std::clock()` sums CPU cycles across all cores (4 cores × 2 s real time = 8 s CPU time). Always use **wall-clock timers** (`steady_clock`, `omp_get_wtime`, `MPI_Wtime`, `cudaEvent_t`) for speedup measurements.

## Five Rules for Scientific Benchmarking

1. **Warm-up runs**: Execute 1–3 unmeasured iterations to initialize thread pools, touch pages, and wake GPU clocks.
2. **Report the median**: Run 5–10 trials and report the median to filter OS jitter.
3. **Prevent dead-code elimination**: Consume or print a checksum of outputs so `-O3` cannot delete the loop.
4. **Verify correctness first**: Assert numerical agreement against the serial reference before recording speed.
5. **Document hardware & flags**: Physical cores, memory bandwidth, compiler version, and exact flags.

## Exercises

1. **Why did `std::clock()` report 7.8 s for a 2 s 4-core run?**
   <details><summary>Suggested solution</summary>
   `std::clock()` accumulates total CPU time across all 4 cores; switch to `omp_get_wtime()` or `steady_clock`.
   </details>

2. **Fixing `0.0001 ms` benchmarks**: Why can `-O3` collapse a loop to zero time?
   <details><summary>Suggested solution</summary>
   Dead-code elimination removes computations whose results are unused; print the result or store it into a `volatile` sink.
   </details>

3. **Trade-off of `-march=native`**: When should you avoid `-march=native`?
   <details><summary>Suggested solution</summary>
   Avoid it when distributing binaries to older CPUs lacking AVX2/AVX-512, which will crash with `Illegal instruction`.
   </details>
