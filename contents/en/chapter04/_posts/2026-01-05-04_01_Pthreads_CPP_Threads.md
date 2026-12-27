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

Spawning OS processes via `fork()` duplicates address-space metadata and isolates memory, forcing IPC copies to share arrays. **The problem:** how to run concurrent execution streams over the same in-memory arrays with minimal creation overhead?

## Core Idea of the Solution

**The Thread Idea:** Run multiple execution contexts inside **one process**—sharing Code, Globals, and Heap while keeping a private **Stack** and **Registers** per thread. Modern C++ `std::thread` (and C++20 `std::jthread` with automatic joining) wraps POSIX threads cleanly with type safety.

![Multithreaded memory model: shared Heap/Globals with private Stack and registers per thread]({{ site.baseurl }}/public/images/diagrams/svg/04_01_process_threads_memory.svg)
*Multithreaded memory model: shared Heap/Globals with private Stack and registers per thread*

<div class="textbook-statement" markdown="1">
**Thread Lifecycle Rule.** Every joinable `std::thread` must be `.join()`ed or `.detach()`ed before destruction, or C++ immediately calls `std::terminate()`.
</div>

```cpp
#include <thread>
#include <vector>

void worker(int tid, const std::vector<double>& a, double& partial) {
    double s = 0.0; // Biến cục bộ trên Stack riêng -> không xung đột!
    for (size_t i = tid; i < a.size(); i += 4) s += a[i];
    partial = s;
}

std::vector<std::thread> ts;
double partials[4]{};
for (int t = 0; t < 4; ++t)
    ts.emplace_back(worker, t, std::cref(a), std::ref(partials[t]));
for (auto& th : ts) th.join();
```

## Concrete Numbers Walkthrough

Spawning a `std::thread` costs roughly $10\text{–}30\,\mu\text{s}$. For microsecond tasks, reuse workers via a **Thread Pool** instead of spawning per task.

## Self-Check Exercises

1. What bug happens if you pass `&t` (the loop counter's address) to 4 newly spawned Pthreads?
2. Why does the snippet use `std::ref(partials[t])` instead of passing `partials[t]` directly?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Data race: the main loop increments `t` before threads dereference `&t`, so multiple threads observe duplicate IDs.
2. `std::thread` copies arguments by value by default; `std::ref` passes a real reference.

</details>
