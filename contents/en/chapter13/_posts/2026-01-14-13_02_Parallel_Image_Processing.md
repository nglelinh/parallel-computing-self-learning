---
layout: post
title: "Parallel Image Processing: 2D Filters, Edge Detection, and Separability"
chapter: '13'
order: 2
lang: en
categories: [chapter13]
lesson_type: required
excerpt: "Achieving 60+ FPS on 4K video by combining per-pixel GPU parallelism, 2D Halo Tiling, and separable 1D filter factorization (K² → 2K)."
---

## The Problem: Real-Time 4K Filtering Exceeds Single-Core Budgets

A $15 \times 15$ Gaussian blur on a 4K frame (8.3M pixels) requires 1.87 billion multiply-adds per frame—impossible on one CPU core within a $16.6\text{ ms}$ (60 FPS) budget.

## Core Solution Idea: 2D Data Parallelism + Separable Filter Factorization

Map one GPU thread per pixel with 2D Shared-Memory Halo Tiling, and exploit **separability** ($G = u v^T$) for Gaussian/Sobel/Box filters: running a 1D horizontal pass followed by a 1D vertical pass cuts work from $K^2$ to **$2K$** (7.5x fewer ops for $K = 15$!).

![Parallel Image Processing Pipeline]({{ site.baseurl }}/public/images/diagrams/svg/13_02_parallel_image_pipeline.svg)

## Self-Check

1. By what factor does separating a $21 \times 21$ Gaussian filter reduce arithmetic operations?
2. Why does the vertical 1D pass benefit from Shared-Memory tiling on row-major images?
