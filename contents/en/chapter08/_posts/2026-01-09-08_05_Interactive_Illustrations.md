---
layout: post
title: "Interactive Illustrations — Chapter 08"
chapter: '08'
order: 5
lang: en
categories: [chapter08]
lesson_type: optional
excerpt: "Visual explorations and interactive simulations for Chapter 08."
---

This page brings together the visual aids and interactive explorations for the core hardware and algorithmic mechanisms of Chapter 08:

- **Tiled GEMM & Roofline**: watch operational intensity scale linearly with tile size $B$.
- **Kernel Fusion**: compare DRAM traffic with Thrust fancy iterators and Triton fused kernels.

As you experiment, vary one parameter at a time (block size, memory stride, tile dimension) and observe how latency and throughput respond before writing production kernels.
