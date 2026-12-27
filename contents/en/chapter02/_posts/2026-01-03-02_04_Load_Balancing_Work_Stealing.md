---
layout: post
title: "Load balancing: static and dynamic assignment, work stealing, independent parallel tasks"
chapter: '02'
order: 4
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Why one overloaded core stalls all others and how dynamic queues and Work Stealing fix it."
---

In Mandelbrot rendering or primality testing on $[1, N]$, per-item cost varies by orders of magnitude. Static index slicing lets 3 cores finish in $0.2\text{ s}$ and sit idle while core 4 grinds for $3.8\text{ s}$. **Parallel runtime is always dictated by the slowest worker: $T_P = \max_i T_i$.**

## Core Idea of the Solution

**Core solution ideas:**

- **Fine-grained Dynamic Scheduling:** Slice work into small chunks in a shared queue so idle workers grab the next chunk (trade-off: central queue lock contention at high $P$).
- **Work Stealing:** Give each worker a private deque—push/pop locally at the bottom (lock-free, cache-friendly); only idle workers steal large chunks from the top of a busy peer's deque.

![Static assignment imbalance versus dynamic scheduling and Work Stealing]({{ site.baseurl }}/public/images/diagrams/svg/02_04_load_balancing.svg)
*Static assignment imbalance versus dynamic scheduling and Work Stealing*

<div class="textbook-definition" markdown="1">
**Load Imbalance Factor.** With per-core times $T_i$ and mean $\bar{T} = \frac{1}{P}\sum_{i=1}^P T_i$, imbalance is $\lambda = \frac{\max_i T_i}{\bar{T}} \ge 1$ ($\lambda = 1$ is ideal).
</div>

## Concrete Numbers Walkthrough

Four cores taking $1.0, 1.2, 1.4, 4.4\text{ s}$ have $\bar{T} = 2.0\text{ s}$ yet finish in $4.4\text{ s}$ ($\lambda = 2.2$, wasting over $54\%$ of compute capacity).

## Self-Check Exercises

1. Why is `chunk = 1` bad for a 10-million-iteration trivial loop?
2. In Work Stealing, why do thieves steal from the *top* (older/larger tasks) while owners pop from the *bottom*?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Queue synchronization overhead dwarfs the tiny per-iteration work.
2. It minimizes contention, gives thieves large subtrees (fewer steals), and preserves cache locality for the owner.

</details>
