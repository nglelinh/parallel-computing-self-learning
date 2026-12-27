---
layout: post
title: "MPI Collective Operations: Bcast, Scatter, Gather, and Allreduce"
chapter: '09'
order: 3
lang: en
categories: [chapter09]
lesson_type: required
excerpt: "Replacing O(P) root bottlenecks with O(log P) binomial-tree and bandwidth-optimal ring collectives across MPI_COMM_WORLD."
---

## MPI Collectives: $O(\log P)$ Trees and Bandwidth-Optimal Rings

MPI Collectives (`MPI_Bcast`, `MPI_Scatter`, `MPI_Gather`, `MPI_Reduce`, `MPI_Allreduce`, `MPI_Alltoall`) replace $O(P)$ root loops with $O(\log P)$ binomial trees and bandwidth-optimal ring algorithms. Every rank in the communicator must invoke the collective in matching order.

![MPI Collective Patterns]({{ site.baseurl }}/public/images/diagrams/svg/09_03_mpi_collectives.svg)

{% include reel.html src="mpi-collectives.mp4" caption="Video animation: Binomial-Tree MPI_Bcast in O(log P) steps" %}

## Exercises

1. **Binomial tree speedup**: On $P = 1024$ ranks, how many latency steps does `MPI_Bcast` take vs. a naive loop on Rank 0?
   <details><summary>Suggested solution</summary>
   $\log_2(1024) = 10$ steps vs. $1023$ steps (>100× fewer latency rounds).
   </details>
