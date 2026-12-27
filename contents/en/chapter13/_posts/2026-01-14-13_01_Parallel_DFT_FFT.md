---
layout: post
title: "Parallel Discrete and Fast Fourier Transform (DFT & FFT)"
chapter: '13'
order: 1
lang: en
categories: [chapter13]
lesson_type: required
excerpt: "Cutting complexity from O(N²) to O(N log N) via parallel Cooley–Tukey butterfly stages and handling distributed communication via the Transpose FFT."
---

## The Problem: Direct $O(N^2)$ DFT Is Intractable at Real-World Signal Scales

For $N = 10^6$ samples, direct DFT requires $10^{12}$ operations—too slow even when parallelized.

## Core Solution Idea: Parallel Butterfly Stages + Distributed Transpose FFT

**Cooley–Tukey FFT** factors the transform into $\log_2 N$ independent **butterfly** stages ($O(N \log N)$ total work). On distributed clusters, large-stride stages cause heavy network traffic; the standard **Transpose FFT** (used in FFTW and cuFFT) runs local row FFTs $\to$ a single **`MPI_Alltoall` transpose** $\to$ local column FFTs.

![Parallel FFT Butterfly Stages]({{ site.baseurl }}/public/images/diagrams/svg/13_01_parallel_fft_butterfly.svg)

## Self-Check

1. Roughly how many times fewer operations does FFT perform than direct DFT for $N = 2^{20}$?
2. What is the dominant network bottleneck in distributed 3D FFT?
