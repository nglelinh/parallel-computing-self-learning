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

## Capstone Lab 1: OpenMP Speedup, False Sharing & Cache Blocking

Follow the 5-step HPC benchmarking protocol: (1) establish a verified `-O3 -march=native` serial baseline $T_1$; (2) reproduce and eliminate False Sharing (`alignas(64)` / `reduction`); (3) benchmark `i-j-k` vs. `i-k-j` + SIMD + 64×64 cache blocking; (4) compare `static`/`dynamic`/`guided` on Mandelbrot; (5) pin threads with `OMP_PROC_BIND=spread`.

![OpenMP Lab Workflow]({{ site.baseurl }}/public/images/diagrams/svg/14_01_openmp_lab_workflow.svg)

## Lab Question

1. **Why does SAXPY efficiency $E(p)$ drop sharply beyond 4 cores even with 0% serial code?**
   <details><summary>Suggested solution</summary>
   SAXPY ($I = 0.167$) saturates the socket's DRAM bandwidth with just 2–4 cores; extra cores stall waiting on RAM.
   </details>
