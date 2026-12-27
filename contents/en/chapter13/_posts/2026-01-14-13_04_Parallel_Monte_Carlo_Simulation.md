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

## Parallel Monte Carlo and Counter-Based RNGs (`Philox`)

Never share `rand()` across threads (hidden global lock) or seed weak LCGs with `time() + tid` (cross-thread correlations). Use stateless **Counter-Based RNGs** like **`Philox4x32-10`** (`cuRAND`, PyTorch), mapping `(thread_id, step)` directly to independent, deterministic random numbers using only a few registers.

![Parallel Monte Carlo Counter-Based RNG]({{ site.baseurl }}/public/images/diagrams/svg/13_04_parallel_monte_carlo_rng.svg)

## Exercises

1. **Monte Carlo convergence**: Since standard error scales as $O(1/\sqrt{M})$, how many more samples are needed to cut error by 10×?
   <details><summary>Suggested solution</summary>
   $10^2 = 100\times$ more samples.
   </details>
