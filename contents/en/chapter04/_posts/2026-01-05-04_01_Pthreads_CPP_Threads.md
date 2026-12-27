---
layout: post
title: "Pthreads and C++ threads"
chapter: '04'
order: 1
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Managing OS thread lifecycles, passing arguments safely, and shared Heap versus private Stacks."
---

## Processes, Threads, and Modern C++ `std::thread` / `std::jthread`

Threads within the same process share the **Heap and globals** while keeping **private Stacks and CPU registers**. Always prefer `std::thread` (or C++20 `std::jthread`, which auto-joins via RAII) over raw `pthread_create`, and wrap reference arguments in `std::ref()`.

![Multithreaded memory model: shared Heap/Globals with private Stack and registers per thread]({{ site.baseurl }}/public/images/diagrams/svg/04_01_process_threads_memory.svg)

```cpp
// Accumulate into a local variable first, then write once to avoid False Sharing
void partial_sum(const std::vector<double>& a, size_t lo, size_t hi, double& out) {
    double s = 0.0;
    for (size_t i = lo; i < hi; ++i) s += a[i];
    out = s;
}
```

## Common Pitfalls

- **Destroying a joinable `std::thread`**: Immediately invokes `std::terminate()`. Always `join()` (or use `std::jthread`).
- **Oversubscription**: Cap CPU-bound pools at `std::thread::hardware_concurrency()`.

## Exercises

1. **Why is `std::ref(x)` mandatory for `int&` parameters in `std::thread`?**
   <details><summary>Suggested solution</summary>
   `std::thread` decays and copies arguments by default; `std::ref` wraps the reference in a copyable `std::reference_wrapper`.
   </details>
