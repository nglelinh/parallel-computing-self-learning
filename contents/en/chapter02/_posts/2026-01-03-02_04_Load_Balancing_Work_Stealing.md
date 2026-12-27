---
layout: post
title: "Load balancing: static and dynamic assignment, work stealing, independent parallel tasks"
chapter: '02'
order: 4
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Why one overloaded core stalls all others and how dynamic queues and Work Stealing fix it."
---

## Load Balancing and the Straggler Problem

In synchronized parallel programs, total runtime is dictated by the slowest worker: $T_{\text{total}} = \max_i T_i$.

![Static assignment imbalance versus dynamic scheduling and Work Stealing]({{ site.baseurl }}/public/images/diagrams/svg/02_04_load_balancing.svg)

## Four Scheduling Strategies

| Strategy | Mechanism | Overhead | Best Fit |
|---|---|---|---|
| **Static (Block)** | Equal $N/p$ contiguous slices up front | Zero (best cache locality) | Uniform iterations (SAXPY, elementwise ops) |
| **Static Cyclic / Guided** | Round-robin or exponentially shrinking chunks | Very low | Predictable triangular workloads (Gaussian elimination) |
| **Dynamic** | Shared work queue handing out chunks on demand | Medium–High | Unpredictable workloads (Mandelbrot, Ray Tracing) |
| **Work Stealing** | Per-core deque: local LIFO pop, remote FIFO steal | Near-zero when busy | Recursive tasks, trees, graphs (OpenMP Tasks, TBB, Cilk) |

## Exercises

1. **Triangular loop imbalance**: In `for i=0..N-1: for j=0..i-1`, how much more work does thread 3 get than thread 0 under default 4-thread static block scheduling, and how do you fix it?
   <details><summary>Suggested solution</summary>
   Thread 3 gets ~7× more work than thread 0. Switch to `schedule(static, 16)` (block-cyclic) or `schedule(guided)`.
   </details>

2. **Dynamic chunk sizing**: Explain the trade-off between `chunk = 1` and `chunk = N/p`.
   <details><summary>Suggested solution</summary>
   `chunk = 1` maximizes balance but creates severe queue contention and false sharing; `chunk = N/p` degenerates to static. Aim for chunks taking tens of microseconds each.
   </details>
