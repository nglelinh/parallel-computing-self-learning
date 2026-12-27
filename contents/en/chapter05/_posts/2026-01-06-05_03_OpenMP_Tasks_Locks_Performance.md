---
layout: post
title: "Tasks, locks, OpenMP performance"
chapter: '05'
order: 3
lang: en
categories:
- chapter05
lesson_type: required
excerpt: "Parallelizing recursion and tree/graph traversals with `#pragma omp task` and cutoff thresholds."
---

`#pragma omp for` cannot parallelize linked lists (`while (p)`), trees, or divide-and-conquer recursion because the iteration count is unknown upfront. **The problem:** how to spawn work dynamically at runtime without drowning in millions of tiny tasks?

## Core Idea of the Solution

**The OpenMP Task + Cutoff Idea:** One thread (`#pragma omp single`) spawns `#pragma omp task` units into a runtime pool executed by idle peers via work stealing, synchronized with `#pragma omp taskwait`. Always guard recursion with a size cutoff (`if (n > CUTOFF)`) so tiny leaf calls run serially with zero tasking overhead.

![OpenMP task tree (#pragma omp task & taskwait) with cutoff threshold]({{ site.baseurl }}/public/images/diagrams/svg/05_03_openmp_task_dag.svg)
*OpenMP task tree (#pragma omp task & taskwait) with cutoff threshold*

<div class="textbook-statement" markdown="1">
**The Missing `single` Pitfall.** Calling `#pragma omp task` inside `#pragma omp parallel` without `#pragma omp single` causes all $P$ threads to spawn $P$ duplicate copies of the same task tree!
</div>

```cpp
long fib(int n) {
    if (n < 20) return fib_serial(n); // Ngưỡng cắt cutoff: tránh nổ task!
    long x, y;
    #pragma omp task shared(x)
    x = fib(n - 1);
    #pragma omp task shared(y)
    y = fib(n - 2);
    #pragma omp taskwait
    return x + y;
}
// Gọi từ bên ngoài:
// #pragma omp parallel
// #pragma omp single
// ans = fib(42);
```

## Concrete Numbers Walkthrough

Computing `fib(42)` without a cutoff spawns over **500M tasks**; adding cutoff `n < 25` caps task count around $10^4$, yielding $\approx 6.8\times$ speedup on 8 cores.

## Self-Check Exercises

1. Why must `x, y` in `fib` be marked `shared(x)` instead of relying on the default?
2. What overhead does `#pragma omp for nowait` eliminate?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Inside `omp task`, local variables default to `firstprivate`—without `shared(x)`, updates go to a discarded copy!
2. It removes the implicit end-of-loop barrier when the next loop is independent.

</details>
