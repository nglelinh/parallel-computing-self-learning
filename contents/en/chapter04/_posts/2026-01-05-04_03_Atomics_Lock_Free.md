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

## `std::atomic`, Compare-And-Swap (CAS), and Memory Ordering

`std::atomic<T>` maps directly to hardware atomic instructions (`LOCK XADD`, `CMPXCHG`) without OS mutex sleep overhead. The universal building block is the **CAS retry loop** (`compare_exchange_weak`), paired with the right `std::memory_order` (`seq_cst` by default, `acquire`/`release` for producer-consumer handoffs, `relaxed` for pure counters).

![Lock-free Compare-And-Swap (CAS) retry loop for atomic updates]({{ site.baseurl }}/public/images/diagrams/svg/04_03_atomic_cas_loop.svg)

## Pitfalls

- **ABA Problem**: Reusing a freed address tricks CAS into assuming nothing changed; solve with version-tagged pointers or epoch reclamation.
- **Atomic contention**: 64 cores hammering one `std::atomic` still suffer 40 ns MESI bounces—privatize counters first!

## Exercises

1. **Acquire-Release pairing**: Why is `memory_order_relaxed` unsafe for a `ready` flag guarding `payload` on ARM CPUs?
   <details><summary>Suggested solution</summary>
   ARM's weakly ordered memory model can reorder `payload` reads/writes past a relaxed store/load; use `release` on the flag store and `acquire` on the flag load.
   </details>
