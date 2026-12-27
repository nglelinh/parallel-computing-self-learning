---
layout: post
title: "Parallel Image Processing: 2D Filters, Edge Detection, and Separability"
chapter: '13'
order: 2
lang: en
categories: [chapter13]
lesson_type: required
excerpt: "Achieving 60+ FPS on 4K video by combining per-pixel GPU parallelism, 2D Halo Tiling, and separable 1D filter factorization (K² → 2K)."
---

## Parallel Image Processing and Separable 1D Filters

Factoring separable 2D kernels (Gaussian blur, Sobel) into a horizontal $1 \times K$ pass plus a vertical $K \times 1$ pass drops work from $K^2$ to $2K$ ops/pixel, while GPU Shared-Memory Halo Tiling removes redundant HBM fetches.

![Parallel Image Processing Pipeline]({{ site.baseurl }}/public/images/diagrams/svg/13_02_parallel_image_pipeline.svg)

## Exercises

1. **Operation savings for a $21 \times 21$ Gaussian filter**: Compare 2D direct vs. separable 1D+1D ops per pixel.
   <details><summary>Suggested solution</summary>
   441 vs. 42 ops/pixel (**10.5× fewer operations**).
   </details>
