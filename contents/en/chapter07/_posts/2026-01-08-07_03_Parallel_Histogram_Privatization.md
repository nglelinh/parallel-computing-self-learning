---
layout: post
title: "Parallel Histogram and Shared-Memory Privatization"
chapter: '07'
order: 3
lang: en
categories: [chapter07]
lesson_type: required
excerpt: "Eliminating global atomicAdd contention by maintaining per-block private histograms in on-chip Shared Memory and merging once."
---

## Parallel Histogram and Shared-Memory Privatization

Directly calling `atomicAdd(&global_hist[bin], 1)` on Global Memory serializes threads whenever input distributions skew toward hot bins. **Privatization** gives each block a private `__shared__ unsigned int s_hist[256]`, absorbs millions of fast on-chip atomics inside SRAM, and commits only 256 global `atomicAdd` calls per block at the end.

![Privatized GPU Histogram]({{ site.baseurl }}/public/images/diagrams/svg/07_03_histogram_privatization.svg)

## Exercises

1. **Global atomic reduction**: For a $4096 \times 4096$ image across 128 blocks, how many fewer global `atomicAdd` calls does Privatization emit?
   <details><summary>Suggested solution</summary>
   Drops from 16.78M down to at most $128 \times 256 = 32{,}768$ (**>512× fewer** global atomics).
   </details>
