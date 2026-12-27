---
layout: post
title: "Modern Applications — Chapter 08"
chapter: '08'
order: 7
lang: en
categories: [chapter08]
lesson_type: optional
excerpt: "Real-world systems applying Chapter 08 concepts."
---

- **FlashAttention & PyTorch 2 (`torch.compile`)**: fuses QKV matrix multiply and Softmax via tiling and Triton/CUDA to cut attention memory from $O(N^2)$ to $O(N)$.
- **RAPIDS cuDF & cuML**: GPU-accelerated dataframes and ML built directly on Thrust and CUB.
- **Quantized LLM Inference (FP8/INT4)**: exploits Tensor Cores for millisecond-latency serving.
