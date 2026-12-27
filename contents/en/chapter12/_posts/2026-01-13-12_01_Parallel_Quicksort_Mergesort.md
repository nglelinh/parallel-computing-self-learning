---
layout: post
title: "Parallel Quicksort and Parallel Mergesort"
chapter: '12'
order: 1
lang: en
categories: [chapter12]
lesson_type: required
excerpt: "Why only parallelizing recursive calls stalls under Amdahl's Law at the root partition/merge, and how Prefix-Scan partition and Binary-Search merge unlock full scaling."
---

## The Problem: Naive Recursive Parallelism Stalls at ~2–4x Speedup

Spawning two parallel tasks for the left and right halves of Quicksort or Mergesort leaves the top-level $O(N)$ `partition` or `merge` **serial**—creating an Amdahl bottleneck that caps speedup regardless of core count.

## Core Solution Idea: Parallelize Partition and Merge Themselves

- **Parallel Quicksort**: Run an **Exclusive Prefix Scan** over `a[i] < pivot` flags to scatter elements left/right in $O(\log N)$ depth.
- **Parallel Mergesort**: Take the median of sorted array $A$, binary-search its split point in sorted array $B$, and merge the two independent sub-pairs concurrently.

![Parallel Quicksort and Mergesort]({{ site.baseurl }}/public/images/diagrams/svg/12_01_parallel_quicksort_mergesort.svg)

## Self-Check

1. With a serial $O(N)$ merge, what is the asymptotic span of Mergesort even with infinite cores?
2. Why do production parallel sorts switch to serial `std::sort` below a threshold (e.g., 4096 elements)?
