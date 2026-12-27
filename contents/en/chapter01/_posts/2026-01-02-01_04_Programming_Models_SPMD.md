---
layout: post
title: "Programming models: SPMD, data parallelism, task parallelism"
chapter: '01'
order: 4
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "Structuring clean parallel code with SPMD and choosing between data parallelism and task parallelism."
---

Writing 1,000 separate programs for 1,000 cores is impossible. **The problem** is designing a clean programming abstraction written once that cleanly expresses both regular array math and irregular recursive or pipeline workloads.

## Core Idea of the Solution

**The SPMD idea (Single Program, Multiple Data):** Every thread or process runs **the same binary**, querying its own ID (`tid` / `rank`) to compute its slice of work. On top of SPMD, choose:

- **Data parallelism:** Partition uniform collections (OpenMP `for`, CUDA).
- **Task parallelism:** Express irregular or pipelined dependencies as a DAG (OpenMP `task`, thread pools).

![Comparing Data Parallelism and Task Parallelism]({{ site.baseurl }}/public/images/diagrams/svg/01_04_data_vs_task_parallel.svg)
*Comparing Data Parallelism and Task Parallelism*

<div class="textbook-definition" markdown="1">
**SPMD Model.** A single program executes concurrently across $P$ workers indexed $r \in \{0, 1, \dots, P-1\}$, with each worker branching on $r$ to select its data slice or role.
</div>

```cpp
// Công thức chia đều N phần tử cho P luồng trong SPMD (xử lý cả khi N không chia hết cho P)
int base = N / P, rem = N % P;
int start = tid * base + (tid < rem ? tid : rem);
int count = base + (tid < rem ? 1 : 0);
int end   = start + count;
```

## Concrete Numbers Walkthrough

With $N = 10$ and $P = 3$: `base = 3, rem = 1`. Worker 0 gets `[0..4)` (4 items), worker 1 gets `[4..7)` (3 items), worker 2 gets `[7..10)` (3 items)—imbalance is at most 1 element.

## Self-Check Exercises

1. Using the SPMD formula above, compute `[start, end)` for each thread when $N = 14, P = 4$.
2. Is recursive Quicksort better modeled with data or task parallelism? Why?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. `base = 3, rem = 2` ⇒ T0: `[0,4)`, T1: `[4,8)`, T2: `[8,11)`, T3: `[11,14)`.
2. **Task parallelism**, because recursive sub-arrays vary unpredictably in size.

</details>
