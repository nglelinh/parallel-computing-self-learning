---
layout: post
title: "SIMD vectorization"
chapter: '05'
order: 4
lang: en
categories:
- chapter05
lesson_type: required
excerpt: "Unlocking hidden data parallelism inside a single CPU core (AVX2/AVX-512) without extra threads."
---

## SIMD Vectorization: 8–16 Lanes Inside Every Single CPU Core

Modern x86/ARM cores house 256-bit (AVX2: 8 `float`s) or 512-bit (AVX-512: 16 `float`s) vector ALUs. Scalar code leaves 87.5%+ of a core's arithmetic lanes dark. Pair **SoA layouts**, `__restrict__` pointers, and `#pragma omp parallel for simd` (with `-O3 -march=native`) to combine multi-core and SIMD parallelism simultaneously.

![SIMD Vectorization (AVX2 256-bit): one instruction adds 8 float32 values per cycle on 1 core]({{ site.baseurl }}/public/images/diagrams/svg/05_04_simd_avx_lanes.svg)

{% include interactive-frame.html path="interactives/chapter05/cpu_viz_simd_lanes.html?lang=en" title="CPU Viz Simulator: Scalar vs SIMD AVX2 (8-Lane FMA Vector Unit)" description="Compare instruction counts and 256-bit YMM vector lane utilization for Scalar vs AVX2 SIMD SAXPY execution." height="600px" %}

## Exercises

1. **Verifying compiler vectorization**: Which GCC flags confirm which loops were auto-vectorized vs. missed?
   <details><summary>Suggested solution</summary>
   `-fopt-info-vec-optimized` and `-fopt-info-vec-missed`.
   </details>
