---
layout: post
title: "Synchronization hardware, barrier implementation, affinity, thread count"
chapter: '03'
order: 4
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Hardware atomic primitives, sense-reversing barriers, and pinning threads to physical cores."
---

In iterative timestep simulations (Jacobi, stencil), no thread may start step $t+1$ before all threads finish step $t$. **The problem:** a naive reusable barrier (`if (++count == P) count = 0;`) breaks when fast threads re-enter the next barrier before slow threads observe `count == 0`, causing permanent deadlock.

## Core Idea of the Solution

**The Sense-Reversing Barrier Idea:** Each thread toggles a private boolean `local_sense` on every barrier pass. The last thread to arrive resets `count` and flips `global_sense = local_sense`; waiting threads spin on `global_sense != local_sense`, cleanly separating consecutive phases. Pairing this with **Thread Affinity** (`OMP_PROC_BIND=close/spread`) keeps threads pinned to physical cores and preserves L1/L2 cache state.

![Barrier synchronization: threads wait until the last thread arrives]({{ site.baseurl }}/public/images/diagrams/svg/03_04_barrier_sync.svg)
*Barrier synchronization: threads wait until the last thread arrives*

<div class="textbook-statement" markdown="1">
**Choosing Thread Count.** For compute-bound workloads, match the number of **physical cores** ($P_{\text{phys}}$); oversubscription triggers OS context switching and cache thrashing.
</div>

```cpp
// Ý tưởng Sense-Reversing Barrier tái sử dụng an toàn
struct Barrier {
    std::atomic<int> count{0};
    std::atomic<bool> sense{false};
    int num_threads;
    void wait(bool &local_sense) {
        local_sense = !local_sense;
        if (count.fetch_add(1) == num_threads - 1) {
            count.store(0);
            sense.store(local_sense, std::memory_order_release);
        } else {
            while (sense.load(std::memory_order_acquire) != local_sense) {}
        }
    }
};
```

## Concrete Numbers Walkthrough

On 64 cores, a centralized counter barrier costs $O(P)$ due to single-line contention; a **Tree Barrier** or **Dissemination Barrier** drops synchronization depth to $O(\log P) = 6$ steps.

## Self-Check Exercises

1. Why does `fetch_add` require hardware atomic support (`LOCK XADD` on x86 or `LL/SC` on ARM)?
2. When is `OMP_PROC_BIND=spread` preferable to `close`?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. To guarantee read-modify-write executes atomically without interleaving.
2. Choose `spread` for memory-bound workloads to span all sockets and aggregate memory bandwidth.

</details>
