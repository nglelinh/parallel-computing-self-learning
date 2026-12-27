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

## OpenMP Fork–Join Model & Variable Scoping

OpenMP spawns a team of threads at `#pragma omp parallel` and joins them at an implicit barrier. Always specify **`default(none)`** so the compiler forces explicit `shared`, `private`, or `firstprivate` declarations—eliminating accidental data races.

![OpenMP Fork–Join execution model with implicit barrier at region exit]({{ site.baseurl }}/public/images/diagrams/svg/05_01_openmp_fork_join.svg)

## Exercises

1. **`private` vs `firstprivate`**: Why does `private(x)` leave `x` uninitialized inside a parallel region, and how do you preserve its incoming value?
   <details><summary>Suggested solution</summary>
   `private(x)` creates a fresh uninitialized stack variable per thread; use `firstprivate(x)` to copy-initialize each thread's copy.
   </details>
