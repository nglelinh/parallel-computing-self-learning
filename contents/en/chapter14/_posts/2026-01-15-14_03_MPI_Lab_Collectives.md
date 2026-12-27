---
layout: post
title: "MPI Lab: Ping-Pong, Collectives, Strong & Weak Scaling"
chapter: '14'
order: 3
lang: en
categories: [chapter14]
lesson_type: required
excerpt: "Measuring cluster α–β via Ping-Pong, benchmarking MPI_Bcast vs. naive loops, and running Strong vs. Weak Scaling studies on a non-blocking 2D stencil."
---

## The Problem: Diagnosing Why a Distributed MPI Job Stops Scaling

Adding more ranks can eventually slow down an MPI program when communication overtakes computation. This lab teaches you to characterize your cluster and separate problem-size limits from algorithmic bottlenecks.

![MPI Strong vs Weak Scaling]({{ site.baseurl }}/public/images/diagrams/svg/14_03_mpi_scaling_benchmark.svg)

## Lab Tasks

1. **Ping-Pong $\alpha$–$\beta$ Fit**: Bounce payloads from $8\text{ B}$ to $16\text{ MB}$ between Rank 0 and Rank 1; fit $T(n) = \alpha + n\beta$.
2. **Collectives Benchmark**: Compare a naive `MPI_Send` loop against `MPI_Bcast` across $P = 2, 4, 8, 16$.
3. **Strong vs. Weak Scaling (Non-Blocking 2D Heat Stencil)**:
   - **Strong**: Fix a $4096 \times 4096$ grid and scale $P$.
   - **Weak**: Fix $1024 \times 1024$ cells *per rank* and verify whether runtime stays flat.

## Self-Check

- Why does Strong Scaling efficiency inevitably fall as $P$ grows very large?
- In Weak Scaling, what causes a mild $O(\log P)$ upward drift?
