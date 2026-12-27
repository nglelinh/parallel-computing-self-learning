---
layout: post
title: "SMP, NUMA, interconnection networks"
chapter: '03'
order: 2
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Why initializing an array on one thread slows down the other socket on a dual-socket NUMA server."
---

## SMP vs. NUMA: Why Memory Distance Matters on Multi-Socket Servers

Single-socket machines offer Uniform Memory Access (**SMP**). Multi-socket servers (2–8 CPUs) attach local DRAM to each socket (**NUMA — Non-Uniform Memory Access**): remote reads across UPI/Infinity Fabric suffer **1.5–2.2× higher latency** and lower bandwidth.

![Comparing SMP (uniform access) and NUMA (per-socket local memory)]({{ site.baseurl }}/public/images/diagrams/svg/03_02_smp_vs_numa.svg)

## Linux First-Touch Policy

Linux maps physical pages to the NUMA node of the **first thread that writes to them**. Initializing a large array serially on Thread 0 pins 100% of the data to Socket 0, forcing Socket 1 threads into remote traffic. Fix it by initializing in parallel with the exact same `schedule(static)` distribution used in computation:

```cpp
#pragma omp parallel for schedule(static)
for (size_t i = 0; i < N; ++i) A[i] = 0.0;
```

## Exercises

1. **Inspecting NUMA topology**: Which Linux command displays NUMA nodes and relative distances?
   <details><summary>Suggested solution</summary>
   `numactl --hardware` (distance 10 = local, 20+ = remote).
   </details>
