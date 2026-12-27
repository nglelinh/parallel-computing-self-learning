---
layout: post
title: "Interactive Illustrations — Chapter 07"
chapter: '07'
order: 5
lang: en
categories: [chapter07]
lesson_type: optional
excerpt: "Visual explorations and interactive simulations for Chapter 07."
---

This page brings together the visual aids and interactive explorations for the core hardware and algorithmic mechanisms of Chapter 07:

- **Reduction Tree & Blelloch Scan**: visualize Up-Sweep / Down-Sweep phases and compare total work.
- **Privatization & Halo Tiling**: compare DRAM traffic before and after Shared-Memory staging.

As you experiment, vary one parameter at a time (block size, memory stride, tile dimension) and observe how latency and throughput respond before writing production kernels.

{% include interactive-frame.html path="interactives/chapter07/prefix_scan_tree.html" title="Interactive: Blelloch Exclusive Prefix Scan" height="400px" %}
