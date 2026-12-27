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

## Parallel Quicksort and Mergesort: Parallelizing Partition & Merge

Parallelizing only recursive calls leaves $O(n)$ serial `partition` or `merge` at the root—capping speedup via Amdahl's Law. Use **Prefix-Scan Partition** for Quicksort and **Binary-Search Parallel Merge** (splitting $A$ at its midpoint, locating its rank in $B$ via binary search, and merging both halves concurrently) to reach polylogarithmic span.

![Parallel Quicksort and Mergesort]({{ site.baseurl }}/public/images/diagrams/svg/12_01_parallel_quicksort_mergesort.svg)

## Exercises

1. **Serial merge bottleneck**: Why does keeping `std::merge` serial at the root cap 1M-element parallel Mergesort below ~10× speedup regardless of core count?
   <details><summary>Suggested solution</summary>
   The top-level serial merges account for roughly $2 / \log_2(N) \approx 10\%$ of total work, imposing an Amdahl ceiling of $\sim 10\times$.
   </details>
