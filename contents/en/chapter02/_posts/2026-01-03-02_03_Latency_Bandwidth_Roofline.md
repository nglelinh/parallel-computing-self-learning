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

## The Roofline Model: Pinpointing Your Bottleneck

Before optimizing, classify whether your kernel is **Memory-Bound** or **Compute-Bound** using **Arithmetic Intensity ($I$)**:

$$I = \frac{\text{FLOPs}}{\text{Bytes transferred from RAM/HBM}}, \qquad P_{\text{attainable}} \le \min(P_{\text{peak}},\; I \times B_{\text{peak}})$$

The **Ridge Point** $I^* = P_{\text{peak}} / B_{\text{peak}}$ separates the two regimes:
- **$I < I^*$ (Memory-Bound)**: Optimize data reuse (Tiling, Kernel Fusion, lower precision) and coalescing.
- **$I \ge I^*$ (Compute-Bound)**: Optimize SIMD, FMA, Tensor Cores, and branchless arithmetic.

![Roofline Model: Memory-Bound slope versus Compute-Bound ceiling]({{ site.baseurl }}/public/images/diagrams/svg/02_03_roofline_model.svg)

{% include interactive-frame.html path="interactives/chapter02/roofline_model.html" title="Interactive: Roofline Performance Model" height="440px" %}

## Little's Law: Latency × Bandwidth = Required Concurrency

To saturate bandwidth $B$ under latency $L$, hardware must keep $B \times L$ bytes in flight simultaneously (e.g., $2\text{ TB/s} \times 300\text{ ns} = 600\text{ KB}$ in flight on a modern GPU).

## Exercises

1. **Ridge point & SAXPY ceiling**: A CPU has $P_{\text{peak}} = 1.6\text{ TFLOP/s}$ and $B_{\text{peak}} = 200\text{ GB/s}$. Find $I^*$ and the maximum achievable GFLOP/s for FP32 SAXPY ($I = 0.167$).
   <details><summary>Suggested solution</summary>
   $I^* = 8.0\text{ FLOP/B}$; SAXPY caps at $0.167 \times 200 = 33.3\text{ GFLOP/s}$ (~2.1% of peak).
   </details>

2. **Why quantization speeds up LLM decoding**: Explain via Roofline why moving weights from FP32 to FP16 doubles token generation speed at batch size 1.
   <details><summary>Suggested solution</summary>
   Batch-1 decoding is a Memory-Bound GEMV; halving weight bytes doubles $I$ and roughly doubles throughput.
   </details>
