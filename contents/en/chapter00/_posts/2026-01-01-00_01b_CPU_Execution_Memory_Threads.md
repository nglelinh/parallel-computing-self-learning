---
layout: post
title: "Hardware Foundations: One CPU Core, Registers, Cache, Processes & Threads"
chapter: '00'
order: 2
lang: en
categories: [chapter00]
lesson_type: required
excerpt: "The four essential computer-architecture building blocks needed to understand SIMD, Shared Memory, Message Passing, and memory bottlenecks intuitively."
---

Before diving into parallel models (SIMD, OpenMP, CUDA, MPI), four compact single-core fundamentals make every concept across the next 14 chapters click naturally instead of feeling like memorized jargon.

![Four Hardware Foundations Before Parallel Computing]({{ site.baseurl }}/public/images/diagrams/svg/00_02_cpu_core_memory_threads.svg)

## Inside One CPU Core: How `c = a + b` Executes

A single CPU core relies on three tightly coupled units ticking every **clock cycle**:
- **Control Unit (CU):** fetches and decodes instructions.
- **Arithmetic Logic Unit (ALU):** performs the actual additions, multiplications, and comparisons.
- **Registers:** a handful of ultra-fast storage slots sitting right next to the ALU.

This immediately explains modern parallel hardware design:
- Keep **1 Control Unit** and replicate **8–16 ALUs** fed by wide vector registers $\to$ **SIMD** (and scaled to thousands of lanes on a **GPU**).
- Replicate **entire cores** (each with its own Control Unit + ALU) $\to$ multicore **MIMD**.

## The Latency Gap: Registers vs. Cache vs. RAM vs. Network

An ALU adds two numbers in **~1 clock cycle** (~0.3 ns), whereas fetching operands from farther away costs orders of magnitude more:

| Data Location | Approx. Latency | Intuition |
| :--- | :--- | :--- |
| **Registers** | ~1 cycle | Notebook open right on your desk |
| **L1 / L2 Cache** | ~4–12 cycles | Bookshelf next to your chair |
| **Main RAM (DRAM)** | ~200–300 cycles | Walking to the next building |
| **Network / PCIe** | ~5,000+ cycles | Courier shipping across cities |

That $200\times$ compute-to-DRAM gap drives almost every optimization in this course: Row-Major traversal, Cache Blocking, GPU Coalescing, Shared-Memory Tiling, and the Roofline model.

## Processes vs. Threads: The Basis of Distributed vs. Shared Memory

- **Process:** owns an **isolated RAM address space**—Process A cannot dereference a pointer into Process B's memory. This maps directly to **Message Passing (MPI)**.
- **Thread:** lives *inside* a process and **shares the heap and global variables** with peer threads (keeping only a private stack and registers). This maps directly to **Shared Memory (Pthreads, OpenMP)**—fast implicit communication, at the cost of managing race conditions.

## Data Dependency: What Can Actually Run in Parallel?

```cpp
// (1) Embarrassingly independent: iteration i never needs i-1 -> 100% parallel!
for (int i = 0; i < N; ++i) c[i] = a[i] + b[i];

// (2) Loop-carried dependency: iteration i must wait for iteration i-1!
for (int i = 1; i < N; ++i) a[i] = a[i - 1] + 1;
```

Loop (2) cannot simply be split across threads; unlocking parallelism requires restructuring the algorithm itself (such as *Prefix Scan* in Chapter 07).

## Self-Check

1. If an instruction performs 1 `float` add (1 cycle) on data fetched from main RAM (~250 cycles), is the core compute-bound or memory-bound?
2. Can two threads in the same process dereference the same `float* data` pointer? What about two MPI processes on separate nodes?


### Step-by-Step Interactive Walkthrough

{% include interactive-frame.html path="interactives/chapter00/cpu_execution_threads.html?lang=en" title="Step-by-Step Walkthrough: Inside 1 CPU Core, Cache & Threads" height="520px" %}
