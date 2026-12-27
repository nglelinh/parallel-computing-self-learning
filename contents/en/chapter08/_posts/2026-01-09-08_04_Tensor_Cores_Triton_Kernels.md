---
layout: post
title: "Tensor Cores and Modern Block-Level Kernels with Triton"
chapter: '08'
order: 4
lang: en
categories: [chapter08]
lesson_type: required
excerpt: "From scalar FMA instructions to warp-level Tensor Core MMA units, and how Triton lets engineers write near-peak fused GPU kernels at block granularity in Python."
---

## The Problem: Scalar CUDA Cores Hit an Efficiency Ceiling—and Hand-Tuned CUDA Is Fragile

Even with tiled GEMM, issuing scalar multiply-add instructions spends too much energy on instruction dispatch. Modern deep learning workloads spend >90% of time in low-precision matrix multiplies, yet writing raw CUDA/PTX that saturates Tensor Cores with asynchronous memory copies takes hundreds of error-prone lines.

## Core Solution Idea: Hardware Matrix Units (Tensor Cores) + Block-Level Compilers (Triton)

1. **Tensor Cores (MMA)**: All 32 threads in a warp execute a **single hardware instruction** computing $D = A \times B + C$ on matrix tiles (e.g., $16 \times 16$) with FP16/BF16/FP8 inputs and **FP32 accumulation** for numerical stability—delivering **8x–16x** higher TFLOPS than scalar FP32 cores.
2. **Triton**: Raises the programming model from *individual threads* to *blocks/tiles* in Python (`tl.load`, `tl.dot`, `tl.store`). The Triton compiler automatically handles memory coalescing, Shared Memory staging, bank-conflict avoidance, and Tensor Core lowering.

![Tensor Cores and Triton Block-Level Kernels]({{ site.baseurl }}/public/images/diagrams/svg/08_04_tensor_cores_triton.svg)

## Minimal Fused Triton Kernel

```python
import triton
import triton.language as tl

@triton.jit
def fused_add_relu_kernel(x_ptr, y_ptr, out_ptr, N, BLOCK: tl.constexpr):
    pid = tl.program_id(0)
    offs = pid * BLOCK + tl.arange(0, BLOCK)
    mask = offs < N
    x = tl.load(x_ptr + offs, mask=mask)
    y = tl.load(y_ptr + offs, mask=mask)
    out = tl.maximum(x + y, 0.0)   # Fused Add + ReLU in registers!
    tl.store(out_ptr + offs, out, mask=mask)
```

In 10 lines of Python, this kernel matches hand-tuned CUDA C++ by eliminating the intermediate DRAM round-trip.

## Self-Check

1. Why do Tensor Cores multiply FP16/BF16 inputs but accumulate into FP32?
2. What is the fundamental abstraction shift between CUDA (`threadIdx.x`) and Triton (`tl.arange(0, BLOCK)`)?
