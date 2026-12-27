---
layout: post
title: "Scatter, Gather, Fancy Iterators, and Kernel Fusion"
chapter: '08'
order: 2
lang: en
categories: [chapter08]
lesson_type: required
excerpt: "Eliminating intermediate DRAM arrays via Thrust fancy iterators (zip, counting, transform) and mixing Thrust seamlessly with raw CUDA kernels."
---

## Scatter, Gather, and Zero-Memory Kernel Fusion with Fancy Iterators

Prefer **Gather** (`out[i] = in[map[i]]`, race-free) over **Scatter** (`out[map[i]] = in[i]`, prone to write collisions). Thrust **Fancy Iterators** (`counting_iterator`, `zip_iterator`, `transform_iterator`, `permutation_iterator`) fuse index generation and multi-array SoA reads directly in registers with **zero extra HBM allocation**.

![Kernel Fusion with Thrust Fancy Iterators]({{ site.baseurl }}/public/images/diagrams/svg/08_02_thrust_fancy_iterators_fusion.svg)

## Exercises

1. **VRAM saved by `counting_iterator`**: How much VRAM does `make_counting_iterator(0)` save over storing an explicit `int` index array for $N = 10^8$?
   <details><summary>Suggested solution</summary>
   400 MB of VRAM and 400 MB of HBM read bandwidth.
   </details>
