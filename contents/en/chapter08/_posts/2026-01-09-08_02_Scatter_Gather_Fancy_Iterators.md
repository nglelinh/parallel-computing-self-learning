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

## The Problem: Chained Library Calls Spill Intermediate Arrays to DRAM

Computing a dot product $\sum_i x_i y_i$ by running `thrust::transform` into a temporary array `tmp` followed by `thrust::reduce(tmp)` adds $N$ DRAM writes and $N$ DRAM reads. On memory-bound workloads, those wasted round-trips nearly **double** runtime.

## Core Solution Idea: Kernel Fusion via Fancy Iterators

Thrust **fancy iterators** (`counting_iterator`, `zip_iterator`, `transform_iterator`, `permutation_iterator`) allocate zero DRAM—they evaluate expressions on the fly inside registers, **fusing** multiple operations into a single memory pass.

![Kernel Fusion with Thrust Fancy Iterators]({{ site.baseurl }}/public/images/diagrams/svg/08_02_thrust_fancy_iterators_fusion.svg)

## Mixing Thrust with Custom CUDA Kernels

You never have to choose exclusively between Thrust and raw CUDA. Extract raw device pointers via **`thrust::raw_pointer_cast`** with zero copies:

```cpp
thrust::device_vector<float> d_x(N), d_y(N);
// 1. Fused Thrust primitive (zero temporary DRAM):
float dot = thrust::inner_product(d_x.begin(), d_x.end(), d_y.begin(), 0.0f);

// 2. Pass directly to a custom CUDA kernel:
float* raw_x = thrust::raw_pointer_cast(d_x.data());
myCustomKernel<<<grid, block>>>(raw_x, N);
```

Note the classic data-movement contrast: **Gather** (`out[i] = in[map[i]]`) is naturally race-free, whereas **Scatter** (`out[map[i]] = in[i]`) races whenever `map` contains duplicate target indices.

## Self-Check

1. For $N = 10^7$ `float`s, how many MB of DRAM traffic does unfused `transform`+`reduce` use versus fused `inner_product`?
2. Why is Gather race-free even when `map` has duplicates, whereas Scatter is not?
