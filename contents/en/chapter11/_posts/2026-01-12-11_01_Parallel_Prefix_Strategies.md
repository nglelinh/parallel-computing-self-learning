---
layout: post
title: "Large-Scale Parallel Prefix Strategies Across Cores and Clusters"
chapter: '11'
order: 1
lang: en
categories: [chapter11]
lesson_type: required
excerpt: "Scaling Prefix Sum beyond a single GPU block or node to billion-element arrays using the three-phase Block–Scan–Add pattern."
---

## The Problem: Single-Block Scans Cannot Directly Cover Billion-Element Arrays

Blelloch's scan runs at peak speed inside one GPU block (e.g., 1024 items), but across thousands of blocks or hundreds of MPI nodes, synchronizing every tree level globally is prohibitively slow.

## Core Solution Idea: Three-Phase Block–Scan–Add

Partition the array into $P$ contiguous chunks:
1. **Local Scan (Zero Comm)**: Each worker scans its chunk and records its chunk sum $S_i$.
2. **Scan Chunk Totals ($O(\log P)$)**: Run an exclusive scan over just the $P$ sums (e.g., `MPI_Exscan`) to obtain `offset[i]`.
3. **Uniform Add (Zero Comm)**: Add `offset[i]` to every element of chunk $i$.

![Three-Phase Multi-Block Prefix Scan]({{ site.baseurl }}/public/images/diagrams/svg/11_01_multiblock_prefix_scan.svg)

## Self-Check

1. For $N = 10^8$ elements across $P = 100$ MPI ranks, does Phase 2 communication depend on $N$ or only on $P$?
2. How does `MPI_Exscan` differ from `MPI_Scan` on Rank 0?
