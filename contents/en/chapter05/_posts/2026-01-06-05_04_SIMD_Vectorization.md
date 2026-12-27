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

Getting $7\times$ on 8 OpenMP threads feels great—yet you may still be leaving **7/8 of each core's compute idle**! Modern CPU cores house 256-bit (AVX2: 8 `float`s) or 512-bit (AVX-512: 16 `float`s) vector registers. Scalar code leaves most ALU lanes empty.

## Core Idea of the Solution

**The SIMD Vectorization Idea:** Structure inner loops for compiler auto-vectorization or annotate `#pragma omp simd`:

- Eliminate pointer aliasing with `__restrict`.
- Keep memory access contiguous (`stride-1`, SoA layout).
- Keep inner loops branch-light. Combine `#pragma omp parallel for simd` to multiply **multicore $\times$ SIMD lanes**!

![SIMD Vectorization (AVX2 256-bit): one instruction adds 8 float32 values per cycle on 1 core]({{ site.baseurl }}/public/images/diagrams/svg/05_04_simd_avx_lanes.svg)
*SIMD Vectorization (AVX2 256-bit): one instruction adds 8 float32 values per cycle on 1 core*

<div class="textbook-statement" markdown="1">
**Verify, Don’t Guess.** Compile with `-O3 -march=native -fopt-info-vec-optimized` (GCC) or `-Rpass=loop-vectorize` (Clang) to confirm which loops actually vectorized.
</div>

```cpp
// Kết hợp đa nhân + vector hóa SIMD + __restrict chống aliasing
void saxpy(int n, float a, const float* __restrict x, float* __restrict y) {
    #pragma omp parallel for simd
    for (int i = 0; i < n; ++i) {
        y[i] = a * x[i] + y[i];
    }
}
```

## Concrete Numbers Walkthrough

On one AVX2+FMA core, an L2/L3-resident `float` dot product ($N=10^6$) drops from $1.4\text{ ms}$ (scalar) to $0.21\text{ ms}$ (vectorized)—**$6.7\times$ faster on a single core**.

## Self-Check Exercises

1. Why does the compiler often refuse to auto-vectorize `add(float* c, float* a, float* b, int n)` without `__restrict`?
2. How many 64-bit `double` values fit in one 512-bit AVX-512 register?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. Without `__restrict`, `c` might overlap `a+1` (aliasing), creating a hidden loop-carried dependency that forbids vector execution.
2. $512 / 64 = 8$ `double` values.

</details>

{% include interactive-frame.html path="interactives/chapter05/cpu_viz_simd_lanes.html?lang=en" title="CPU Viz Simulator: Scalar vs SIMD AVX2 (8-Lane FMA Vector Unit)" description="Compare instruction counts and 256-bit YMM vector lane utilization for Scalar vs AVX2 SIMD SAXPY execution." height="600px" %}
