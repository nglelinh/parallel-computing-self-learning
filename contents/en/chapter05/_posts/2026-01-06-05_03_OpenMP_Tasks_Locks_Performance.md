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

## OpenMP Tasks (`#pragma omp task`) and Work Stealing

For recursive divide-and-conquer algorithms, trees, and task DAGs, launch the root task inside `#pragma omp single` and guard recursion with a **cutoff threshold** (e.g., `n < 4096`) so task creation overhead never dominates real work. Always call `#pragma omp taskwait` before merging child outputs.

![OpenMP task tree (#pragma omp task & taskwait) with cutoff threshold]({{ site.baseurl }}/public/images/diagrams/svg/05_03_openmp_task_dag.svg)

## Exercises

1. **Why is `#pragma omp single` required around the root task call?**
   <details><summary>Suggested solution</summary>
   Without `single`, every thread in the parallel region executes the entire recursive root redundantly.
   </details>
