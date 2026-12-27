---
layout: post
title: introduction
order: 3
chapter: home
---

# Parallel Computing Self-Learning

Parallel computing divides a problem among processing units that run at the same time: CPU cores, GPU threads, or machines in a cluster. The speed gained depends not only on the number of processing units. It also depends on how data sits in memory, on the cost of synchronization and communication, and on the part of the work that cannot be divided.

The course moves from architecture and performance models to shared-memory, GPU and distributed-memory programming, then to classic parallel algorithms and applications. The code uses C/C++ with Pthreads, OpenMP, CUDA, Thrust and MPI.

## Interactive Explorer

Open the **[Parallel Systems Explorer]({{ '/explore/?lang=en' | relative_url }})** — a 4-level interactive architecture map (from HPC Cluster & MPI, NUMA/NVLink Compute Node, Multi-Core CPU with MESI/SIMD, down to GPU Streaming Multiprocessors, HBM Coalescing, and Tensor Cores) with step-by-step animations and direct links into every chapter.

## Prerequisites

- C/C++: pointers, arrays, functions.
- Basic data structures.
- Basic linear algebra: matrices, matrix multiplication, linear systems.
- Basic operating systems: processes, threads, memory.

## Structure

The course has 15 chapters, from Chapter 00 to Chapter 14, in five parts. Each chapter has its main lessons and three closing pages: **Interactive Illustrations**, **History** and **Modern Applications**.
