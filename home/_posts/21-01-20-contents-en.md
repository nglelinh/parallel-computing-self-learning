---
layout: post
title: contents
chapter: home
order: 4
---

## Overview of 15 chapters in five parts

Each chapter has its main lessons and three closing pages: **Interactive Illustrations**, **History** and **Modern Applications**.

## Part I — Foundations · Chapters 00–02

### [Chapter 00: Preparation]({{ site.baseurl }}/contents/en/chapter00/) (6 lessons)
Parallel programming, a review of C/C++ and memory layout, and the gcc, OpenMP, CUDA and MPI environment.

### [Chapter 01: Parallel Architectures]({{ site.baseurl }}/contents/en/chapter01/) (7 lessons)
Why parallel systems are used; shared memory, message passing and SIMD; the memory hierarchy; programming models.

### [Chapter 02: Performance]({{ site.baseurl }}/contents/en/chapter02/) (7 lessons)
Speedup, efficiency, Amdahl's and Gustafson's laws, latency, bandwidth, the Roofline model and load balancing.

## Part II — Shared Memory · Chapters 03–05

### [Chapter 03: Shared Memory]({{ site.baseurl }}/contents/en/chapter03/) (7 lessons)
Memory modules, bank conflicts, SMP, NUMA, cache coherence, false sharing, synchronization hardware and barriers.

### [Chapter 04: Threads]({{ site.baseurl }}/contents/en/chapter04/) (7 lessons)
Pthreads and C++ threads, mutexes, critical sections, condition variables, atomics, lock-free programming, race conditions and deadlocks.

### [Chapter 05: OpenMP and SIMD]({{ site.baseurl }}/contents/en/chapter05/) (7 lessons)
Parallel regions, variable scope, for loops, schedule, reduction, tasks, locks, OpenMP performance and SIMD vectorization.

## Part III — GPUs · Chapters 06–08

### [Chapter 06: Basic CUDA]({{ site.baseurl }}/contents/en/chapter06/) (7 lessons)
SIMT, warps, grids, blocks, threads, a first kernel, the GPU memory hierarchy, coalescing, shared memory and synchronization.

### [Chapter 07: Parallel Primitives on GPUs]({{ site.baseurl }}/contents/en/chapter07/) (7 lessons)
Reduction, prefix sum, histogram and stencil on GPUs.

### [Chapter 08: Thrust and Modern Kernels]({{ site.baseurl }}/contents/en/chapter08/) (7 lessons)
Thrust, scatter/gather, iterators, scan, tiled matrix multiplication, Tensor Cores and Triton.

## Part IV — Distributed Memory · Chapters 09–10

### [Chapter 09: Message Passing and MPI]({{ site.baseurl }}/contents/en/chapter09/) (7 lessons)
Message-passing systems, clusters, point-to-point and collective communication, non-blocking communication and MPI debugging.

### [Chapter 10: MapReduce and Parallelism for Machine Learning]({{ site.baseurl }}/contents/en/chapter10/) (6 lessons)
MapReduce, Hadoop, Spark, Ray, Ring-AllReduce, NCCL and parallel training strategies.

## Part V — Algorithms and Applications · Chapters 11–14

### [Chapter 11: Parallel Prefix and Matrix Operations]({{ site.baseurl }}/contents/en/chapter11/) (7 lessons)
Parallel prefix, matrix multiplication, matrix powers, linear systems, eigenvalues, sparse matrices and SpMV.

### [Chapter 12: Parallel Sorting]({{ site.baseurl }}/contents/en/chapter12/) (6 lessons)
Quicksort, mergesort, odd-even transposition, shearsort, bucket sort, radix sort and enumeration sort.

### [Chapter 13: Applications]({{ site.baseurl }}/contents/en/chapter13/) (7 lessons)
Parallel DFT and FFT, image processing, density estimation, clustering, PCA, itemsets and Monte Carlo simulation.

### [Chapter 14: Labs, Projects and Exams]({{ site.baseurl }}/contents/en/chapter14/) (7 lessons)
OpenMP, CUDA and MPI labs, projects, and university exams.
