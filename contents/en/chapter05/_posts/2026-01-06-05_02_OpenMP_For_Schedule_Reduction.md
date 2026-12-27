---
layout: post
title: "for, schedule, reduction"
chapter: '05'
order: 2
lang: en
categories:
- chapter05
lesson_type: required
excerpt: "One-line loop parallelization, choosing the right schedule, and lock-free aggregation with `reduction`."
---

## `#pragma omp parallel for`, `schedule`, `collapse`, and `reduction`

Use `reduction(+:sum)` to eliminate both Data Races and False Sharing in one clause. Pick `schedule(static)` for uniform loops, `schedule(dynamic, chunk)` for irregular workloads, `schedule(guided)` for triangular loops, and `collapse(2)` when the outer loop has fewer iterations than CPU cores.

![Comparing OpenMP loop schedules: static, dynamic, and guided]({{ site.baseurl }}/public/images/diagrams/svg/05_02_openmp_schedules.svg)

## Exercises

1. **Why use `collapse(2)` on an `8 × 10000` loop on a 32-core CPU?**
   <details><summary>Suggested solution</summary>
   Without `collapse(2)`, only 8 of 32 cores receive work; `collapse(2)` exposes 80,000 iterations to all 32 cores.
   </details>
