---
layout: post
title: "Latency, bandwidth, the Roofline model"
chapter: '02'
order: 3
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Instantly diagnose whether a kernel is compute-bound or memory-bound with one ratio."
---

Engineers often spend a week hand-tuning SIMD arithmetic only to see **zero speedup**. **The problem:** they are optimizing compute while the processor is actually starved waiting for DRAM bandwidth.

## Core Idea of the Solution

**The Roofline Idea (2009):** Compute **Arithmetic Intensity** $I$ (FLOPs performed per byte moved from DRAM) and compare it to the hardware **Ridge Point** $I^* = \pi_{\text{peak}} / \beta_{\text{mem}}$:

- If $I < I^*$: **Memory-Bound** → focus on cache tiling, coalescing, or lower precision (FP16) to raise $I$.
- If $I > I^*$: **Compute-Bound** → focus on SIMD, FMA, and Tensor Cores.

![Roofline Model: Memory-Bound slope versus Compute-Bound ceiling]({{ site.baseurl }}/public/images/diagrams/svg/02_03_roofline_model.svg)
*Roofline Model: Memory-Bound slope versus Compute-Bound ceiling*

<div class="textbook-theorem" markdown="1">
**Roofline Performance Bound.** Given peak compute $\pi_{\text{peak}}$ (FLOP/s), memory bandwidth $\beta_{\text{mem}}$ (Byte/s), and arithmetic intensity $I$ (FLOP/Byte):
$$
P_{\text{max}}(I) = \min\!\left(\pi_{\text{peak}},\; \beta_{\text{mem}} \cdot I\right), \qquad I^* = \frac{\pi_{\text{peak}}}{\beta_{\text{mem}}}.
$$
</div>

## Concrete Numbers Walkthrough

Consider a GPU with $\pi_{\text{peak}} = 20\text{ TFLOP/s}$ and $\beta_{\text{mem}} = 1\text{ TB/s}$ ⇒ $I^* = 20\text{ FLOP/Byte}$.
- FP32 AXPY (`y[i] = a*x[i] + y[i]`): 2 FLOPs per 12 Bytes ⇒ $I = 0.17 \ll 20$ → heavily **Memory-Bound** (capped at $167\text{ GFLOP/s}$).
- $N \times N$ GEMM ($2N^3$ FLOPs, $12N^2$ Bytes): $I = N/6$. At $N=1024$, $I \approx 170 \gg 20$ → **Compute-Bound** once tiled.


{% include interactive-frame.html path="interactives/chapter02/roofline_model.html" title="Interactive: Roofline Performance Model" height="440px" %}

## Self-Check Exercises

1. A CPU has $\pi_{\text{peak}} = 400\text{ GFLOP/s}$ and $\beta_{\text{mem}} = 50\text{ GB/s}$. Find $I^*$ and the peak achievable GFLOP/s for an FP64 dot product.
2. How does *operator fusion* change arithmetic intensity $I$?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. $I^* = 8\text{ FLOP/Byte}$. FP64 dot product: $2/16 = 0.125\text{ FLOP/Byte} \implies P_{\text{max}} = 6.25\text{ GFLOP/s}$.
2. Fusion keeps intermediate values in registers instead of round-tripping to DRAM, reducing bytes transferred and **increasing $I$**.

</details>
