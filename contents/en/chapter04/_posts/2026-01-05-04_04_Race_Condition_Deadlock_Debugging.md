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

## Deadlocks, Data Races, and ThreadSanitizer (TSan)

Prevent **Deadlock** by eliminating circular wait with a global lock order or C++17's **`std::scoped_lock(m1, m2)`**. Catch invisible **Data Races** automatically with **ThreadSanitizer** (`g++ -O1 -g -fsanitize=thread -pthread app.cpp`).

![Circular wait Deadlock between two threads and two mutexes (prevented by lock ordering)]({{ site.baseurl }}/public/images/diagrams/svg/04_04_deadlock_cycle.svg)

## Exercises

1. **Deadlock vs. Livelock**: How do they differ?
   <details><summary>Suggested solution</summary>
   Deadlocked threads block indefinitely; livelocked threads actively change state (burning CPU) while repeatedly backing off each other without making progress.
   </details>
