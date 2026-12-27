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

## The Problem: Hand-Writing Raw CUDA Kernels for Standard Primitives Is Slow and Error-Prone

Sorting 10 million floats or computing a vector norm in raw CUDA demands manual `cudaMalloc`, multi-pass reductions, bank-conflict tuning, and boilerplate error checks. In real engineering, rebuilding solved primitives wastes time and introduces bugs.

## Core Solution Idea: Separate WHAT to Compute from HOW It Schedules on Hardware

**Thrust** mirrors the **C++ STL** (`host_vector`, `device_vector`, `transform`, `reduce`, `sort`, `exclusive_scan`) while lowering calls to architecture-tuned **CUB** GPU kernels under the hood.

![Thrust GPU Pipeline]({{ site.baseurl }}/public/images/diagrams/svg/08_01_thrust_pipeline.svg)

## Minimal Code: 10 Lines Replacing 120 Lines of Raw CUDA

```cpp
#include <thrust/device_vector.h>
#include <thrust/transform_reduce.h>
#include <thrust/sort.h>
#include <thrust/functional.h>

struct Square {
    __host__ __device__ float operator()(float x) const { return x * x; }
};

float computeNormAndSort(const std::vector<float>& h_in) {
    thrust::device_vector<float> d_v = h_in; // Automatic cudaMalloc + H2D copy
    float sum_sq = thrust::transform_reduce(
        d_v.begin(), d_v.end(), Square{}, 0.0f, thrust::plus<float>());
    thrust::sort(d_v.begin(), d_v.end());    // High-speed GPU radix sort
    return std::sqrt(sum_sq);
} // Automatic cudaFree via RAII
```

Rule of thumb: **start with Thrust/CUB/cuBLAS**, profile with Nsight, and hand-craft raw CUDA only for custom bottlenecks.

## Self-Check

1. How does `thrust::device_vector` prevent GPU memory leaks compared to raw `cudaMalloc`/`cudaFree`?
2. Which Thrust algorithm computes an element-wise sum of two `device_vector`s?
