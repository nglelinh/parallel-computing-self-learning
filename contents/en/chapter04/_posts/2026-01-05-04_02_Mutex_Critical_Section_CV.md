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

The seemingly atomic `counter++` compiles to three machine instructions: **Load → Add → Store**. Two threads running `counter++` on `0` can both load `0` and both store `1`—**losing an update!** Meanwhile, in Producer–Consumer queues, spinning `while (queue.empty()) {}` burns $100\%$ CPU doing nothing.

## Core Idea of the Solution

**Core solution ideas:**

- **Mutex + RAII (`std::lock_guard`):** Protect read-modify-write inside a mutually exclusive **critical section** that unlocks automatically on scope exit.
- **Condition Variable (`std::condition_variable`):** Put consumers to **sleep** until producers push work and call `notify_one()`. Always pass a predicate `cv.wait(lk, pred)` to guard against *spurious wakeups*.

![A mutex serializes access so only one thread enters the Critical Section at a time]({{ site.baseurl }}/public/images/diagrams/svg/04_02_mutex_critical_section.svg)
*A mutex serializes access so only one thread enters the Critical Section at a time*

<div class="textbook-statement" markdown="1">
**Minimal Critical Section Rule.** Keep mutex-held regions as tiny as possible—never hold a lock during heavy computation or blocking I/O.
</div>

```cpp
// Producer–Consumer an toàn với condition_variable
std::mutex mtx;
std::condition_variable cv;
std::queue<int> q;

// Consumer: ngủ cho đến khi hàng đợi khác rỗng (chống spurious wakeup)
std::unique_lock<std::mutex> lk(mtx);
cv.wait(lk, [&]{ return !q.empty(); });
int item = q.front(); q.pop();
lk.unlock(); // Mở khóa ngay trước khi xử lý item!
```

## Concrete Numbers Walkthrough

Locking a shared mutex on every one of $10^6$ increments serializes execution (speedup $< 0.2\times$). Accumulating locally and locking **once** at the end speeds it up by over $100\times$.

## Self-Check Exercises

1. Why does `cv.wait()` require `std::unique_lock` instead of `std::lock_guard`?
2. What bug occurs if you replace `cv.wait(lk, pred)` with `if (q.empty()) cv.wait(lk);`?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. `wait()` must temporarily unlock the mutex while sleeping and re-lock on wakeup; `lock_guard` cannot unlock mid-scope.
2. On a spurious wakeup (or another consumer stealing the item), the thread pops from an empty queue and crashes.

</details>
