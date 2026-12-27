---
layout: post
title: "Parallel Monte Carlo Simulation and Independent RNG Streams"
chapter: '13'
order: 4
lang: en
categories: [chapter13]
lesson_type: required
excerpt: "Why embarrassingly parallel Monte Carlo breaks under shared rand() or naive thread seeds, and how counter-based RNGs (Philox) guarantee independence and determinism."
---

## The Problem: Shared or Correlated RNGs Silently Break Parallel Monte Carlo

Monte Carlo error shrinks as $1/\sqrt{N}$, making it a classic embarrassingly parallel workload. Yet calling standard `rand()` across threads serializes on an internal lock, while seeding classic LCGs with `thread_id` often creates correlated or overlapping streams that bias statistical results.

## Core Solution Idea: Counter-Based RNGs (Philox / Threefry)

Modern parallel RNGs like **Philox** (default in cuRAND, PyTorch, JAX) compute random numbers via a stateless cryptographic bijection:

$$u = \text{Philox}(\text{key}=\text{seed},\; \text{counter}=(\text{thread\_id},\; \text{step}))$$

This guarantees statistical independence across millions of threads, $O(1)$ jump-ahead, and **bit-for-bit reproducibility** regardless of core count.

![Parallel Monte Carlo Counter-Based RNG]({{ site.baseurl }}/public/images/diagrams/svg/13_04_parallel_monte_carlo_rng.svg)

## Self-Check

1. To cut Monte Carlo estimation error by **10x**, by what factor must you increase the sample count $N$?
2. Why is seeding per-thread RNGs with `time(NULL)` inside a parallel region a classic bug?
