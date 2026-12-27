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

## Parallel Cooley–Tukey FFT and `MPI_Alltoall` Transposes

Each of the $\log_2 N$ **Butterfly stages** executes $N/2$ independent butterfly updates. For distributed 2D/3D FFTs (`FFTW-MPI`, `cuFFTMp`), ranks run local 1D FFTs along axis X, perform a global **`MPI_Alltoall`** transpose, and run local 1D FFTs along axis Y/Z—making bisection network bandwidth the primary bottleneck.

![Parallel FFT Butterfly Stages]({{ site.baseurl }}/public/images/diagrams/svg/13_01_parallel_fft_butterfly.svg)

## Exercises

1. **DFT vs. FFT speedup at $N = 2^{20}$**: Compare $N^2$ vs. $N \log_2 N$.
   <details><summary>Suggested solution</summary>
   $2^{40}$ vs. $20 \times 2^{20}$ — an algorithmic speedup of **52,428×** before adding any parallelism.
   </details>
