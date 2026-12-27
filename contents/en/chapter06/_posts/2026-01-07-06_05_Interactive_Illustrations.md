---
layout: post
title: "Interactive Illustrations — Chapter 06"
chapter: '06'
order: 5
lang: en
categories: [chapter06]
lesson_type: optional
excerpt: "Visual explorations and interactive simulations for Chapter 06."
---

This page brings together the visual aids and interactive explorations for the core hardware and algorithmic mechanisms of Chapter 06:

- **Grid–Block–Warp Hierarchy & Divergence**: observe 32-lane execution masks across `if/else` branches.
- **Memory Coalescing & Bank Padding**: compare memory transaction counts for stride 1 vs stride 32.

As you experiment, vary one parameter at a time (block size, memory stride, tile dimension) and observe how latency and throughput respond before writing production kernels.

{% include interactive-frame.html path="interactives/chapter06/warp_divergence.html" title="Interactive: CUDA Warp Divergence Visualizer" height="400px" %}
