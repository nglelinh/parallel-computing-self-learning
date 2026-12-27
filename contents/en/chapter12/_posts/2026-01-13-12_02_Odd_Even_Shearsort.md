---
layout: post
title: "Odd–Even Transposition Sort and 2D Shearsort"
chapter: '12'
order: 2
lang: en
categories: [chapter12]
lesson_type: required
excerpt: "How neighbor-only Compare–Split turns simple local swaps into clean distributed sorting on 1D MPI rings and 2D meshes."
---

## The Problem: Random Global Access Hurts Distributed Interconnects

On 1D rings and 2D meshes, distant communication is expensive while nearest-neighbor links are fast and contention-free.

## Core Solution Idea: Local Compare–Split Phases

1. **Odd–Even Transposition Sort**: Each rank sorts its local $N/P$ chunk, then alternates Even phases `((0,1), (2,3)...)` and Odd phases `((1,2), (3,4)...)` using Compare–Split (lower rank keeps smaller half, upper keeps larger half). After at most $P$ phases, the global array is sorted using only neighbor exchanges.
2. **Shearsort (2D Mesh)**: Alternate sorting rows in **snake order** (even rows left-to-right, odd rows right-to-left) and columns top-to-bottom. Clean rows double every two phases, finishing in **$\log_2 N + 1$ phases**.

![Odd-Even and Shearsort]({{ site.baseurl }}/public/images/diagrams/svg/12_02_oddeven_shearsort.svg)

## Self-Check

1. Trace Odd–Even Sort on `[8, 3, 5, 1]` phase by phase until sorted.
2. Why does Shearsort require alternating (snake-order) row directions?
