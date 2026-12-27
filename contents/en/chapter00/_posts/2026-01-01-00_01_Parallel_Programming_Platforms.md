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

In modern workloads with billions of elements, a serial program leaves 7, 15, or thousands of hardware cores idle. **The core problem** is not merely running faster—it is decomposing a computation into concurrent sub-tasks while preserving exact correctness and keeping coordination overhead small.

## Core Idea of the Solution

Instead of pushing one core faster, we **decompose work into independent units** and map it onto the matching hardware platform:

- **Multicore CPU (shared memory):** dozens of strong low-latency cores suited for complex control flow (Pthreads, OpenMP).
- **GPU (thousands of lightweight cores):** massive throughput for uniform array operations (CUDA, Triton).
- **Distributed cluster (message passing):** pooling memory and accelerators across nodes over a network (MPI, NCCL).

![Serial execution on 1 core versus parallel execution across 4 cores]({{ site.baseurl }}/public/images/diagrams/svg/00_01_serial_vs_parallel.svg)
*Serial execution on 1 core versus parallel execution across 4 cores*

<div class="textbook-statement" markdown="1">
**Core Principle.** A parallel program beats its serial baseline only when computation savings exceed decomposition, synchronization, and communication overhead: $T_P = T_{\text{compute}}/P + T_{\text{overhead}} < T_1$.
</div>

```cpp
// Ý tưởng: cộng mảng 10 triệu phần tử song song bằng OpenMP
#include <omp.h>
double sum = 0.0;
#pragma omp parallel for reduction(+:sum)
for (long i = 0; i < N; ++i) {
    sum += a[i];
}
```

## Concrete Numbers Walkthrough

For $N = 10^7$ `double` values, one core takes roughly $12\text{ ms}$. Across 4 cores with local accumulation via `reduction`, each core processes $2.5 \times 10^6$ elements in $\approx 3.2\text{ ms}$, giving a speedup $S \approx 3.75\times$.

## Self-Check Exercises

1. A task takes $T_1 = 20\text{ s}$ on 1 core. On 8 cores, fixed synchronization overhead is $1.5\text{ s}$. Compute $T_8$ and speedup $S_8$.
2. Is a 4K image $3\times 3$ stencil filter better suited to a CPU or GPU? Why?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. $T_8 = 20/8 + 1.5 = 4.0\text{ s}$, so $S_8 = 20 / 4.0 = 5.0\times$.
2. Better suited to a **GPU** because millions of pixels apply the exact same independent arithmetic with high data parallelism.

</details>
