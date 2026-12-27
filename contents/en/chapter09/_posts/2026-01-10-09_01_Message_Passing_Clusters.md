---
layout: post
title: "Message-Passing Model, Interconnects, and Clusters"
chapter: '09'
order: 1
lang: en
categories: [chapter09]
lesson_type: required
excerpt: "Why shared memory hits a scaling wall beyond a single server, and how the Alpha–Beta latency-bandwidth model governs distributed MPI clusters."
---

## Distributed-Memory Clusters, MPI, and the Hockney ($\alpha - \beta$) Model

When problem size exceeds a single server's RAM, compute nodes communicate explicitly over high-speed interconnects (InfiniBand RDMA, ~1–2 µs latency) using **MPI**. Transfer time follows the **Hockney model**: $T_{\text{comm}}(n) = \alpha + n/\beta$. Always coalesce small messages into bulk transfers so latency $\alpha$ is amortized.

![Distributed Cluster and MPI Architecture]({{ site.baseurl }}/public/images/diagrams/svg/09_01_distributed_cluster_mpi.svg)

## Exercises

1. **Message coalescing**: With $\alpha = 2\text{ µs}$ and $\beta = 20\text{ GB/s}$, compare sending $10^5$ `double`s individually vs. as one 800 KB message.
   <details><summary>Suggested solution</summary>
   Individually: ~200 ms; coalesced: $2 + 40 = 42\text{ µs}$ (**4,760× faster**).
   </details>
