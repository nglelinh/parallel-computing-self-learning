---
layout: post
title: "Thrust Library: High-Level Transform, Reduce, and Sort"
chapter: '08'
order: 1
lang: en
categories: [chapter08]
lesson_type: required
excerpt: "Writing STL-clean GPU code that compiles to near-peak CUB kernels—separating algorithmic intent from manual block-indexing boilerplate."
---

## NVIDIA Thrust: High-Level STL Productivity at GPU Speed

**Thrust** provides STL-like containers (`thrust::device_vector`) and battle-tested GPU primitives (`transform_reduce`, `exclusive_scan`, `sort_by_key`, `copy_if`). Prefer `transform_reduce` over separate `transform` + `reduce` to fuse operations and eliminate intermediate HBM traffic, and never index `d_vec[i]` inside a host loop.

![Thrust GPU Pipeline]({{ site.baseurl }}/public/images/diagrams/svg/08_01_thrust_pipeline.svg)

## Exercises

1. **Why is `thrust::transform_reduce` faster than `transform` followed by `reduce`?**
   <details><summary>Suggested solution</summary>
   It fuses both passes into a single kernel, avoiding writing and re-reading an intermediate array in HBM.
   </details>
