---
layout: post
title: "Race conditions, deadlocks, debugging threads"
chapter: '04'
order: 4
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Identifying the 4 Coffman deadlock conditions and catching elusive concurrency bugs with ThreadSanitizer."
---

Concurrency bugs are notoriously **non-deterministic**: 99 test runs pass, and the 100th production run silently corrupts data (**Data Race**) or freezes permanently (**Deadlock**). Adding `printf` statements can even alter timing and make the bug vanish (*Heisenbug*).

## Core Idea of the Solution

**Systematic prevention & detection:**

- **Break Deadlocks by design:** Deadlock requires all 4 Coffman conditions (*mutual exclusion, hold-and-wait, no preemption, circular wait*). Break **circular wait** via a global **lock ordering** (or C++17 `std::scoped_lock(m1, m2)`).
- **Automated detection with ThreadSanitizer (TSan):** Compile with `-fsanitize=thread -g` to catch data races deterministically with exact stack traces.

![Circular wait Deadlock between two threads and two mutexes (prevented by lock ordering)]({{ site.baseurl }}/public/images/diagrams/svg/04_04_deadlock_cycle.svg)
*Circular wait Deadlock between two threads and two mutexes (prevented by lock ordering)*

<div class="textbook-definition" markdown="1">
**Data Race (C++ Standard).** Two unsynchronized threads access the same memory location, **at least one access is a write**, and neither *happens-before* the other. In C++, a data race is *Undefined Behavior*.
</div>

```bash
# Bắt Data Race tự động bằng ThreadSanitizer (GCC / Clang)
g++ -O1 -g -fsanitize=thread -pthread buggy.cpp -o buggy_tsan
./buggy_tsan
```

## Concrete Numbers Walkthrough

In `transfer(from, to)`: concurrent `transfer(A, B)` and `transfer(B, A)` deadlock if each locks `from` then `to`. Replacing with `std::scoped_lock lk(from.mtx, to.mtx);` eliminates circular wait completely.

## Self-Check Exercises

1. If two threads concurrently *read* an unlocked global variable, is that a Data Race?
2. Why use `-O1 -g` with `-fsanitize=thread`?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. No—at least one access must be a write.
2. `-g` preserves file/line info for stack traces while `-O1` keeps runtime reasonable.

</details>
