---
layout: post
title: "Atomics and lock-free programming"
chapter: '04'
order: 3
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Eliminating mutex locks with hardware Compare-And-Swap (CAS) and memory-ordering pitfalls."
---

If a thread holding a mutex is preempted by the OS, all waiting threads stall. For high-throughput counters, stacks, and queues, we want thread safety **without blocking locks**.

## Core Idea of the Solution

**The Atomic & CAS Idea:** Instead of locking a region, hardware provides `compare_exchange_weak(expected, desired)`: it writes `desired` iff `x == expected`; otherwise it reloads `expected` and retries in a `while` loop. This guarantees **lock-free** progress: at least one thread always advances even if peers are preempted.

![Lock-free Compare-And-Swap (CAS) retry loop for atomic updates]({{ site.baseurl }}/public/images/diagrams/svg/04_03_atomic_cas_loop.svg)
*Lock-free Compare-And-Swap (CAS) retry loop for atomic updates*

<div class="textbook-definition" markdown="1">
**Memory Ordering.** Compilers and CPUs reorder independent loads/stores. In C++: `relaxed` guarantees atomicity only; `release`–`acquire` establishes a *happens-before* edge; `seq_cst` (default) enforces a single global order.
</div>

```cpp
// Cập nhật giá trị lớn nhất toàn cục không cần mutex bằng CAS
void atomic_max(std::atomic<double>& max_val, double v) {
    double old = max_val.load(std::memory_order_relaxed);
    while (old < v && !max_val.compare_exchange_weak(old, v)) {}
}
```

## Concrete Numbers Walkthrough

In `atomic_max`, $99\%$ of calls exit immediately at `old < v` with **zero cache-line write invalidations**—far faster than acquiring a mutex.

## Self-Check Exercises

1. Briefly explain the **ABA problem** in a pointer-based lock-free stack.
2. When should you prefer `compare_exchange_weak` over `compare_exchange_strong`?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Thread 1 reads `A`, pauses; Thread 2 pops `A` and `B`, then reuses address `A`. Thread 1's CAS succeeds falsely because the pointer equals `A` again (fixed with version-tagged pointers).
2. Prefer `weak` inside retry loops—it avoids extra instructions on LL/SC architectures like ARM.

</details>
