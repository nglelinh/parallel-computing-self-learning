---
layout: post
title: "Stencil Computations and Shared-Memory Halo Tiling"
chapter: '07'
order: 4
lang: en
categories: [chapter07]
lesson_type: required
excerpt: "Boosting arithmetic intensity for image convolutions and PDE solvers by staging interior tiles plus halo cells into on-chip Shared Memory."
---

## Stencil Computation and Shared-Memory Halo Tiling

A stencil of radius $R$ reuses each input element $(2R+1)$ times in 1D and $(2R+1)^2$ times in 2D. Loading a **`TILE + 2*R`** patch (core + left/right **Halo Cells**) into Shared Memory once per block—and storing fixed filter weights in **`__constant__`** memory—slashes HBM traffic by an order of magnitude.

![Stencil Halo Tiling]({{ site.baseurl }}/public/images/diagrams/svg/07_04_stencil_halo_tiling.svg)

## Exercises

1. **2D Halo savings**: For a $5 \times 5$ ($R=2$) 2D blur with `16 × 16` tiles, compare total HBM reads per block for Naive vs. Halo Tiling.
   <details><summary>Suggested solution</summary>
   Naive reads $256 \times 25 = 6{,}400$ floats; Halo Tiling reads $(16 + 4)^2 = 400$ floats (**16× less HBM traffic**).
   </details>
