---
layout: post
title: "Parallel Sample Sort (Clusters) and Radix Sort (GPUs)"
chapter: '12'
order: 3
lang: en
categories: [chapter12]
lesson_type: required
excerpt: "The two fastest production parallel sorting algorithms: load-balanced regular sampling for MPI clusters and O(N) Scan-powered Radix Sort for GPUs."
---

## Sample Sort (MPI Clusters) and GPU Radix Sort

**Sample Sort** sorts locally across $P$ MPI ranks, gathers $P-1$ evenly spaced samples per rank to pick balanced splitters, and redistributes data in one `MPI_Alltoallv`. On GPUs, **LSD Radix Sort** processes 4–8 bits per pass using Privatized Histogram + Exclusive Prefix Scan in linear $O(N)$ work with zero comparison-branch divergence.

![Sample Sort and GPU Radix Sort]({{ site.baseurl }}/public/images/diagrams/svg/12_03_sample_radix_sort.svg)

## Exercises

1. **Why does GPU Radix Sort beat comparison sorts on $10^8$ 32-bit integers?**
   <details><summary>Suggested solution</summary>
   It runs in linear $O(N)$ work over a fixed number of bit passes (4–8) with predictable memory access and no data-dependent warp divergence.
   </details>
