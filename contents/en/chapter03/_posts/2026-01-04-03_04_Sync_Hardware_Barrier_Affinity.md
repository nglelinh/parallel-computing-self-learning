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

## Hardware Synchronization, Barriers, and Thread Affinity

Hardware atomic instructions (`LOCK CMPXCHG` on x86, `LL/SC` on ARM) underpin locks and **Barriers**. Naive centralized barriers suffer $O(p)$ coherence contention; **Sense-Reversing** and **Tree/Dissemination Barriers** make repeated barriers safe and $O(\log p)$ scalable.

![Barrier synchronization: threads wait until the last thread arrives]({{ site.baseurl }}/public/images/diagrams/svg/03_04_barrier_sync.svg)

## Thread Affinity (Pinning)

Pinning threads prevents OS migrations that thrash private L1/L2 caches and break NUMA locality:

```bash
export OMP_PROC_BIND=spread  # Spread across sockets for max RAM bandwidth (or 'close' for L3 sharing)
export OMP_PLACES=cores
```

## Exercises

1. **`close` vs `spread`**: Running 8 threads of a memory-bound kernel on a 2-socket (16-core/socket) server—which binding wins?
   <details><summary>Suggested solution</summary>
   `spread` (4 threads per socket) doubles available memory bandwidth across both sockets.
   </details>
