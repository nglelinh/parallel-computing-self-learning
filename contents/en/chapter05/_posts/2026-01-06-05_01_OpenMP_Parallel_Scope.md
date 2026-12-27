---
layout: post
title: "Parallel regions, shared and private scope"
chapter: '05'
order: 1
lang: en
categories:
- chapter05
lesson_type: required
excerpt: "Parallelizing C/C++ with compiler pragmas while avoiding subtle shared/private variable bugs."
---

Hand-coding Pthreads for a simple numerical loop takes 40–50 lines of boilerplate structs, slicing, and joins. **The problem:** how to parallelize existing C/C++ incrementally without rewriting the entire algorithm?

## Core Idea of the Solution

**The OpenMP Idea (Fork–Join):** Annotate code with `#pragma omp` directives so the compiler emits thread-team creation (**Fork**) and an implicit join barrier (**Join**). The critical detail is **data scoping**: variables declared outside default to `shared`; variables declared inside are `private`. Always add **`default(none)`** so the compiler forces explicit scoping and prevents accidental races.

![OpenMP Fork–Join execution model with implicit barrier at region exit]({{ site.baseurl }}/public/images/diagrams/svg/05_01_openmp_fork_join.svg)
*OpenMP Fork–Join execution model with implicit barrier at region exit*

<div class="textbook-statement" markdown="1">
**Safe OpenMP Habit.** Always write `default(none)` with explicit `shared(...)` and `private(...)` / `firstprivate(...)`. Plain `private` variables start uninitialized—use `firstprivate` to copy the initial value.
</div>

```cpp
#include <omp.h>
int n = 1000;
#pragma omp parallel default(none) shared(n, a, b)
{
    int tid = omp_get_thread_num();   // private tự động
    int nthreads = omp_get_num_threads();
    // ... mỗi luồng làm việc trên phần của mình
}
```

## Concrete Numbers Walkthrough

Modern OpenMP runtimes reuse an internal thread pool, reducing Fork–Join overhead to $\approx 1\text{–}3\,\mu\text{s}$—nearly $10\times$ cheaper than spawning fresh OS threads.

## Self-Check Exercises

1. What bug happens if `int tmp;` is declared *before* `#pragma omp parallel` and assigned inside the loop?
2. What is the difference between `private(x)` and `firstprivate(x)`?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. `tmp` defaults to `shared`, causing all threads to overwrite the same variable (data race). Declare it inside or list `private(tmp)`.
2. `private(x)` starts uninitialized; `firstprivate(x)` copies the pre-region value of `x`.

</details>
