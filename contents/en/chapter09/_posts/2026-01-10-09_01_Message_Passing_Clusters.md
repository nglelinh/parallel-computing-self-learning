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

## The Problem: Single-Node Shared Memory Cannot Scale to Thousands of Machines

Global climate models and trillion-parameter AI training require hundreds of terabytes of RAM—far beyond any single SMP/NUMA server. Hardware cache coherence (MESI) also breaks down if stretched across thousands of sockets.

## Core Solution Idea: Distributed Memory + Explicit Message Passing (MPI)

Connect hundreds or thousands of independent nodes over a high-speed fabric (InfiniBand, Fat-Tree, Torus/Hypercube). Each process (**rank**) owns private RAM and exchanges explicit messages via **MPI (Message Passing Interface)**—eliminating hardware coherence overhead at planetary scale.

![Distributed Cluster and MPI Architecture]({{ site.baseurl }}/public/images/diagrams/svg/09_01_distributed_cluster_mpi.svg)

## The $\alpha$–$\beta$ Communication Model

Sending an $n$-byte message takes approximately:

$$T_{\text{comm}}(n) = \alpha + n \cdot \beta$$

where $\alpha$ is startup latency ($1$–$5\,\mu\text{s}$ on InfiniBand) and $\beta = 1/B$ is inverse bandwidth. Consequently, **message aggregation** is essential: one 8 KB message beats a thousand 8-byte messages by orders of magnitude.

## Self-Check

1. On a fabric with $\alpha = 2\,\mu\text{s}$ and $B = 25\text{ GB/s}$, how long does a 1 MB transfer take? Is it latency- or bandwidth-dominated?
2. How much slower are 1000 separate 1 KB messages compared to one 1 MB message?
