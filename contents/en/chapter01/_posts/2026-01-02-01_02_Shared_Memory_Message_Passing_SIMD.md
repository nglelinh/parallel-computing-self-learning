---
layout: post
title: "Shared memory, message passing, SIMD"
chapter: '01'
order: 2
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "Flynn's taxonomy and how processing units exchange data across shared memory, message passing, and SIMD."
---

Once multiple compute units work together, the defining question is: **how do they exchange data?** Confusing the three hardware models leads directly to mismatched code (e.g., complex branching inside SIMD lanes or ignoring network latency across nodes).

## Core Idea of the Solution

**Solution framework (Flynn, 1966) & 3 communication models:**

- **SIMD:** One instruction stream drives 8–16 data lanes (AVX2/AVX-512) or 32-lane GPU warps (SIMT)—silicon-efficient, penalized by divergent branches.
- **Shared Memory (MIMD):** All cores share one address space. Implicit communication via loads/stores; easy to start, vulnerable to races and false sharing.
- **Message Passing (MIMD):** Private memory per node with explicit network `Send`/`Recv`. Harder to program, scales to tens of thousands of nodes.

![Three foundational parallel architectures: Shared Memory, Message Passing, and SIMD]({{ site.baseurl }}/public/images/diagrams/svg/01_02_flynn_architectures.svg)
*Three foundational parallel architectures: Shared Memory, Message Passing, and SIMD*

<div class="textbook-definition" markdown="1">
**Flynn’s Taxonomy.** Four classes by instruction and data streams: **SISD** (serial), **SIMD** (vector/GPU), **MISD** (rare, fault-tolerant redundancy), and **MIMD** (multicore CPUs and clusters).
</div>

## Concrete Numbers Walkthrough

A modern supercomputer is a **3-tier hybrid**: **MPI** (message passing) across nodes, **OpenMP** (shared memory) across CPU cores, and **AVX-512 / CUDA** (SIMD/SIMT) inside each core or GPU.

## Self-Check Exercises

1. Why is a flat shared-memory architecture hard to scale to 10,000 CPU cores?
2. Why does data-dependent `if/else` branching reduce SIMD efficiency?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Cache-coherence traffic and memory interconnect contention explode at large core counts.
2. SIMD must execute both the `if` and `else` paths sequentially with lane masking.

</details>
