---
layout: post
title: "Mutexes, critical sections, condition variables"
chapter: '04'
order: 2
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Protecting shared state from data races and avoiding busy-wait CPU burn with condition variables."
---

## Mutex, Critical Sections, and Condition Variables

Protect shared mutable state with RAII wrappers (`std::lock_guard`, `std::unique_lock`) so exceptions or early returns never leak locks. Use `std::condition_variable` with a **predicate lambda** to eliminate busy-waiting and guard against spurious wakeups:

![A mutex serializes access so only one thread enters the Critical Section at a time]({{ site.baseurl }}/public/images/diagrams/svg/04_02_mutex_critical_section.svg)

```cpp
// Producer notifies after releasing the mutex to avoid wake-then-block overhead
{ std::lock_guard<std::mutex> lk(mtx); q.push(val); }
cv.notify_one();

// Consumer waits with predicate against spurious wakeups
std::unique_lock<std::mutex> lk(mtx);
cv.wait(lk, [&] { return !q.empty() || closed; });
```

## Exercises

1. **Why is `if (q.empty()) cv.wait(lk);` buggy?**
   <details><summary>Suggested solution</summary>
   Spurious wakeups or another consumer grabbing the item first can leave `q` empty when `wait()` returns; always pass a predicate (or wrap in `while`).
   </details>
