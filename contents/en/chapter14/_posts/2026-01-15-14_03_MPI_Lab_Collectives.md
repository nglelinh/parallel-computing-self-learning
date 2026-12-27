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

## Capstone Lab 3: 2D Distributed Heat Stencil with MPI Overlap & Scaling

Implement a 2D 5-point heat stencil across $P$ MPI ranks using `MPI_Cart_create`, `MPI_Type_vector` for non-contiguous column halos, and compare blocking `MPI_Sendrecv` against non-blocking `MPI_Isend`/`MPI_Irecv` overlapped with interior computation. Plot both Strong and Weak Scaling using `MPI_MAX` wall-clock time across ranks.

![MPI Strong vs Weak Scaling]({{ site.baseurl }}/public/images/diagrams/svg/14_03_mpi_scaling_benchmark.svg)

## Lab Question

1. **Why report `MPI_MAX` rather than average time across ranks?**
   <details><summary>Suggested solution</summary>
   A parallel job finishes only when its slowest rank finishes.
   </details>
