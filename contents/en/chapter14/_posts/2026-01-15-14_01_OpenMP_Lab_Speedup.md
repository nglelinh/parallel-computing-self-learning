---
layout: post
title: "OpenMP Lab: Measuring Speedup, False Sharing, and Scheduling"
chapter: '14'
order: 1
lang: en
categories: [chapter14]
lesson_type: required
excerpt: "A rigorous benchmarking protocol: -O3 baselines, median wall-clock timing, reproducing and fixing false sharing, and comparing static vs. dynamic schedules."
---

## The Problem: Misleading Speedups from Unoptimized Baselines or Hidden False Sharing

Comparing parallel code against an `-O0` serial baseline produces fake speedups, while overlooking false sharing makes 8 threads slower than 1.

## Four-Step HPC Lab Protocol

![OpenMP Lab Workflow]({{ site.baseurl }}/public/images/diagrams/svg/14_01_openmp_lab_workflow.svg)

1. **Establish a True Baseline**: Compile with `g++ -O3 -march=native -fopenmp`, run one warm-up pass, and take the median of 5 `omp_get_wtime()` runs.
2. **Experiment 1 — False Sharing**: Benchmark unpadded `double partial[T]` vs. `alignas(64)` / `reduction(+:sum)` across $T = 1, 2, 4, 8, 16$.
3. **Experiment 2 — Irregular Scheduling**: Benchmark a triangular loop or Mandelbrot set with `static`, `dynamic, 16`, and `guided`.
4. **Verify & Plot**: Assert $|\text{res}_{\text{par}} - \text{res}_{\text{seq}}| < 10^{-6}$ before plotting Speedup $S(P)$ and Efficiency $E(P)$.

## Evaluation Checklist

- Zero data races and deterministic accuracy within floating-point tolerance.
- Hardware-grounded explanation of where speedup saturates (DRAM bandwidth, false sharing, or tail imbalance).
