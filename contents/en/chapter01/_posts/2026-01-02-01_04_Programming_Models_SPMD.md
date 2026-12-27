---
layout: post
title: "Programming Models: SPMD, Data Parallelism, and Task Parallelism"
chapter: '01'
order: 4
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "How SPMD keeps parallel codebases clean, and when to choose data parallelism versus task parallelism."
---

Writing a program for a 10,000-core supercomputer or a 100,000-thread GPU obviously cannot mean maintaining 10,000 separate source files. Yet if every core simply executed identical instructions on the exact same data, all 10,000 cores would redundantly compute the same answer.

How do we write **one clean codebase** that automatically distributes work across thousands of execution units — handling both regular dense arrays and irregular recursive trees?

## The SPMD Paradigm (Single Program, Multiple Data)

<div class="textbook-definition" markdown="1">
**SPMD (Single Program, Multiple Data).** Every thread or process executes the **exact same executable binary**, but queries its unique identifier (`tid` / `rank` / `threadIdx`) and total participant count (`num_threads` / `world_size`) at runtime. Using those two integers, each unit computes its own slice of data `[start, end)` or branches into a specialized role (such as `rank == 0` gathering results).
</div>

All three pillars of this course — OpenMP, CUDA, and MPI — are built on SPMD:

| Framework | Execution Unit | Identity Query ("Who am I?") | Total Count Query |
| :--- | :--- | :--- | :--- |
| **OpenMP** (Shared Memory) | Thread | `omp_get_thread_num()` | `omp_get_num_threads()` |
| **CUDA** (GPU) | Thread | `blockIdx.x * blockDim.x + threadIdx.x` | `gridDim.x * blockDim.x` |
| **MPI** (Distributed Cluster) | Process | `MPI_Comm_rank(comm, &rank)` | `MPI_Comm_size(comm, &size)` |

Explicit SPMD block partitioning for vector addition $C[i] = A[i] + B[i]$:

```cpp
int tid = omp_get_thread_num();      // 0, 1, ..., P-1
int P   = omp_get_num_threads();

int chunk = (N + P - 1) / P;         // Ceiling division covers remainders
int start = tid * chunk;
int end   = std::min(N, start + chunk);

for (int i = start; i < end; ++i) {
    C[i] = A[i] + B[i];              // Contiguous slice -> maximal spatial locality
}
```

## Two Decomposition Strategies: Data vs. Task Parallelism

![Comparing Data Parallelism and Task Parallelism]({{ site.baseurl }}/public/images/diagrams/svg/01_04_data_vs_task_parallel.svg)
*Comparing Data Parallelism and Task Parallelism*

### 1. Data Parallelism
Apply the **same operation** across partitions of a large, regular collection (arrays, images, matrices, 3D grids). Scales effortlessly to GPUs and SIMD vector units (`#pragma omp parallel for`, CUDA kernels).

### 2. Task Parallelism
Decompose work into **heterogeneous or dynamically spawned tasks** connected by a dependency graph (DAG), executed by a **work-stealing thread pool** so idle cores steal work from busy ones. Ideal for recursive divide-and-conquer, graph traversals, and multi-stage pipelines:

```cpp
void parallel_quicksort(int* a, int lo, int hi) {
    if (hi - lo < 4096) {            // Cutoff prevents task-creation overhead!
        std::sort(a + lo, a + hi + 1);
        return;
    }
    int p = partition(a, lo, hi);
    #pragma omp task shared(a)
    parallel_quicksort(a, lo, p - 1);
    #pragma omp task shared(a)
    parallel_quicksort(a, p + 1, hi);
    #pragma omp taskwait
}
```

## Quick Decision Matrix

| Problem Trait | Choose Data Parallelism | Choose Task Parallelism |
| :--- | :--- | :--- |
| **Data Structure** | Dense arrays, matrices, images, tensors | Trees, graphs, divide-and-conquer, pipelines |
| **Work per Item** | Uniform and known ahead of time | Irregular, input-dependent, dynamic |
| **Best Hardware** | Multi-core CPU + SIMD + **GPU** | **Multi-core CPU** (Work-Stealing Pool) |
| **Main Pitfall** | Load imbalance on irregular loops (use dynamic schedule) | Task-spawning overhead without a cutoff |

## Common Pitfalls

1. **Missing Cutoff in Task Parallelism:** Spawning tasks down to 1-element subarrays makes scheduler overhead orders of magnitude larger than the actual work.
2. **Confusing SPMD with SIMD:** SIMD locks ALU lanes to execute the exact same instruction on the exact same cycle. SPMD threads on MIMD CPUs share one binary but hold independent Program Counters, allowing free branching.

## Self-Check Exercises

1. For $N = 103$ and $P = 8$ using `chunk = (N + P - 1) / P`, compute `[start, end)` for `tid = 0`, `tid = 6`, and `tid = 7`.
2. Classify each workload as Data Parallel, Task Parallel, or Hybrid: (a) 8K RGB-to-Grayscale conversion; (b) Chess game-tree search with alpha-beta pruning; (c) Mandelbrot fractal rendering where per-pixel iteration counts vary from 1 to 10,000.
3. What happens to `parallel_quicksort` if the `hi - lo < 4096` cutoff is removed?
4. Why does SPMD work seamlessly on both Shared Memory (OpenMP) and Distributed Memory (MPI)?

<details markdown="1">
<summary><strong>Detailed Solution Hints</strong></summary>

1. `chunk = 13`. `tid=0`: `[0, 13)` (13); `tid=6`: `[78, 91)` (13); `tid=7`: `[91, 103)` (12 elements).
2. (a) Pure Data Parallelism; (b) Task Parallelism; (c) Data Parallelism with dynamic scheduling (`schedule(dynamic)`) to handle variable per-pixel cost.
3. Millions of tiny tasks overwhelm queue contention and allocation overhead, making the parallel sort much slower than sequential sort.
4. SPMD is purely a source-code organization pattern (one binary parameterized by ID); it makes no assumption about whether memory is shared or distributed.

</details>
