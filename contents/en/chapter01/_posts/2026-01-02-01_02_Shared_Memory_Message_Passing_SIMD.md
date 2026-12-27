---
layout: post
title: "Flynn's Taxonomy: SIMD, Shared Memory, and Message Passing"
chapter: '01'
order: 2
lang: en
categories: [chapter01]
lesson_type: required
excerpt: "Separating two orthogonal architectural axes: Flynn's instruction/data streams (what SIMD truly is) versus Shared vs. Distributed Memory inside MIMD systems."
---

Beginners often mistake **SIMD**, **Shared Memory**, and **Message Passing** for three mutually exclusive alternatives. In reality, they answer **two orthogonal hardware questions**. Separating these two axes makes the entire parallel landscape immediately clear.

![Two Orthogonal Axes: Flynn's Taxonomy and Memory Architecture]({{ site.baseurl }}/public/images/diagrams/svg/01_02_flynn_architectures.svg)

## Axis 1: One Shared Instruction or Independent Instructions? (Flynn, 1966)

Flynn's taxonomy classifies hardware by the number of **Instruction Streams** and **Data Streams**:

- **SISD** (*Single Instruction, Single Data*): classic sequential CPU—one add instruction computes one scalar pair `c[0] = a[0] + b[0]`.
- **SIMD** (*Single Instruction, Multiple Data*): **not a memory-sharing topology**, but a way for **one Control Unit to drive multiple ALUs in lockstep across packed data lanes**.
  - **Inside a single CPU core:** Instead of a 32-bit scalar register holding one `float`, a **256-bit AVX2** register holds **8 `float`s** (or 16 in **512-bit AVX-512**). A single `VADDPS` instruction adds all 8 pairs in **1 clock cycle**, multiplying throughput without duplicating instruction decode logic.
  - **Why SIMD dislikes `if/else`:** Because only one Control Unit issues instructions, divergent lanes must execute both branches serially with lane masks—cutting throughput in half.
  - **GPU extension (SIMT):** GPUs scale this exact principle to 32-thread *warps*.
- **MISD** (*Multiple Instruction, Single Data*): rare; mostly fault-tolerant aerospace voting systems.
- **MIMD** (*Multiple Instruction, Multiple Data*): multiple independent cores, each with its own Control Unit and ALU, executing distinct instruction streams concurrently.

## Axis 2: Inside MIMD, Do Cores Share RAM or Own Private RAM?

Once a system has multiple independent cores (**MIMD**), memory organization defines how they communicate:

- **Shared Memory:** All cores share one global RAM address space (e.g., an 8-core laptop or 64-core server). Threads communicate implicitly through shared variables (**OpenMP**, **Pthreads**)—convenient to program, but vulnerable to race conditions, false sharing, and cache-coherence limits at very high core counts.
- **Distributed Memory / Message Passing:** Every node owns private, isolated RAM. Cores exchange data explicitly over a network via `Send`/`Recv` (**MPI**)—more verbose, yet scalable to tens of thousands of nodes.

## Putting It Together: Modern Systems Stack All Three Layers

| Hardware Level | Architectural Model | Typical Programming Interface |
| :--- | :--- | :--- |
| **Inside 1 CPU core** | **SIMD** (1 instruction across 8–16 vector lanes) | Auto-vectorization, AVX2 / AVX-512, OpenMP `simd` |
| **Across cores in 1 server** | **MIMD + Shared Memory** | OpenMP, `std::thread`, Pthreads |
| **Across nodes in a cluster** | **MIMD + Distributed Memory** | MPI, NCCL (multi-GPU) |

## Self-Check

1. Can a **single-threaded** program running on 1 CPU core still exploit **SIMD**? Explain why.
2. Why does `if (a[i] > 0) ... else ...` hurt SIMD throughput, whereas two MIMD cores taking opposite branches do not stall each other?
3. Why does Shared Memory hit a hardware scaling wall far earlier than Message Passing?


### Step-by-Step Interactive Walkthrough

{% include interactive-frame.html path="interactives/chapter01/simd_shared_distributed.html?lang=en" title="Step-by-Step Walkthrough: SIMD vs Shared Memory vs Distributed Memory" height="520px" %}
