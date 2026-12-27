---
layout: post
title: "Distributed Parallel GEMM (SUMMA) and Matrix Powers"
chapter: '11'
order: 2
lang: en
categories: [chapter11]
lesson_type: required
excerpt: "Why 2D checkerboard partitioning cuts distributed GEMM communication by √P over 1D row strips, plus O(log k) repeated squaring for A^k."
---

## The Problem: 1D Row Partitioning Sends the Entire Matrix $B$ to Every Rank

If $P$ nodes split $A$ into horizontal strips for $C = A \times B$, every node still needs all $N^2$ elements of $B$, causing network traffic to saturate quickly.

## Core Solution Idea: 2D Checkerboard Partitioning (SUMMA) + Repeated Squaring

Arrange $P = q \times q$ nodes in a 2D grid. In **SUMMA**, each step broadcasts a panel of $A$ along processor rows and a panel of $B$ along processor columns, slashing per-node communication to **$O(N^2 / \sqrt{P})$**—a **$\sqrt{P}\times$** reduction!

![2D SUMMA Parallel GEMM]({{ site.baseurl }}/public/images/diagrams/svg/11_02_parallel_gemm_2d_summa.svg)

For **matrix powers $A^k$** (Markov chains, graph path counts), binary **repeated squaring** reduces $k-1$ GEMMs to only $O(\log k)$ parallel GEMMs.

## Self-Check

1. On $P = 64$ nodes ($8 \times 8$), by what factor does 2D SUMMA reduce per-node communication compared to 1D row partitioning?
2. At most how many matrix multiplications does repeated squaring need for $A^{1000}$?
