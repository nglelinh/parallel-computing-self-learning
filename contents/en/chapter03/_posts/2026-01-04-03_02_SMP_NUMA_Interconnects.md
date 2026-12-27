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

On a single-socket PC, every core sits equidistant from RAM (**SMP/UMA**). On 2–4 socket servers (64–256 cores), a single memory controller bottlenecks everything, so each socket gets its own local DRAM (**NUMA**): local reads take ~70 ns, while remote reads across UPI/xGMI take ~130–200 ns and saturate the inter-socket link.

## Core Idea of the Solution

**Core solution idea (First-Touch Policy):** Linux allocates each physical memory page on the NUMA node of the **first thread that writes to it**. Never initialize a huge array serially on thread 0 before a parallel compute loop—initialize it with the **same `#pragma omp parallel for` schedule** so every socket owns its local slice.

![Comparing SMP (uniform access) and NUMA (per-socket local memory)]({{ site.baseurl }}/public/images/diagrams/svg/03_02_smp_vs_numa.svg)
*Comparing SMP (uniform access) and NUMA (per-socket local memory)*

<div class="textbook-statement" markdown="1">
**NUMA First-Touch Rule.** Whichever thread first touches a page pins it to that thread’s local socket DRAM. Parallel initialization can nearly double effective memory bandwidth on dual-socket servers.
</div>

```cpp
// ĐÚNG chuẩn First-Touch trên NUMA: khởi tạo song song đúng lịch chia!
#pragma omp parallel for schedule(static)
for (long i = 0; i < N; ++i) A[i] = 0.0;
```

## Concrete Numbers Walkthrough

On a dual-socket server ($150\text{ GB/s}$ per socket, $300\text{ GB/s}$ aggregate): serial initialization places $100\%$ of pages on Socket 0 (capping bandwidth at $\approx 150\text{ GB/s}$). Parallel first-touch unlocks $\approx 285\text{ GB/s}$.

## Self-Check Exercises

1. Why does calling `malloc()` without writing not yet pin pages to a NUMA socket?
2. What trade-off do Crossbar, Ring, and 2D Mesh interconnects make between latency and hardware cost?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Linux uses lazy physical page allocation—pages are backed only on the first write fault.
2. Crossbar offers lowest latency at $O(P^2)$ cost; Ring is cheap ($O(P)$) with $O(P)$ hops; 2D Mesh balances both at $O(\sqrt{P})$ hops.

</details>
