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

## A Root `for`-Loop Creates an $O(P)$ Serialization Bottleneck

Having Rank 0 send an array to $P = 1024$ ranks in a sequential loop takes 1023 steps while the network sits underutilized.

## Tree and Ring Collective Primitives

MPI collectives (**`MPI_Bcast`**, **`MPI_Scatter`**, **`MPI_Gather`**, **`MPI_Reduce`**, **`MPI_Allreduce`**) are called by every rank in a communicator. Under the hood, MPI automatically selects **binomial trees** ($\log_2 1024 = 10$ steps!) for small payloads and **ring / Rabenseifner** algorithms for large payloads.

![MPI Collective Patterns]({{ site.baseurl }}/public/images/diagrams/svg/09_03_mpi_collectives.svg)

## Minimal Example: Distributed $\pi$ Integration via `MPI_Reduce`

```c
double local_sum = 0.0, global_sum = 0.0;
long long N = 100000000;
double h = 1.0 / N;
for (long long i = rank; i < N; i += size) {
    double x = (i + 0.5) * h;
    local_sum += 4.0 / (1.0 + x * x);
}
local_sum *= h;
MPI_Reduce(&local_sum, &global_sum, 1, MPI_DOUBLE, MPI_SUM, 0, MPI_COMM_WORLD);
```


{% include reel.html src="mpi-collectives.mp4" caption="Video animation: Binomial-Tree MPI_Bcast in O(log P) steps" %}

## Self-Check

1. Compare the step count of a naive root loop versus a binomial-tree `MPI_Bcast` for $P = 4096$ ranks.
2. Why do iterative solvers (like Gradient Descent or Jacobi) prefer `MPI_Allreduce` over `MPI_Reduce`?
