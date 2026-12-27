---
layout: post
title: "Parallel Linear Systems and Eigenvalue Solvers"
chapter: '11'
order: 3
lang: en
categories: [chapter11]
lesson_type: required
excerpt: "Unlocking 100% parallelism in Gauss–Seidel via Red–Black checkerboard coloring, comparing against Jacobi, and scaling Power Iteration for dominant eigenvalues."
---

## Parallel Linear Solvers: Jacobi, Red–Black Gauss–Seidel, and Conjugate Gradient

**Jacobi** is trivially parallel but converges slowly; **Red–Black Gauss–Seidel** colors a 2D 5-point stencil grid like a checkerboard so all Red cells update concurrently from Black neighbors (and vice versa), combining Gauss–Seidel's faster convergence with full parallelism. For large SPD systems, parallel **Conjugate Gradient** relies on 1 SpMV + 2 `Allreduce` dot products per iteration.

![Parallel Jacobi and Red-Black Gauss-Seidel]({{ site.baseurl }}/public/images/diagrams/svg/11_03_jacobi_redblack_eigen.svg)

## Exercises

1. **Why can all Red cells in a 5-point stencil update in parallel?**
   <details><summary>Suggested solution</summary>
   Every 4-connected neighbor of a Red cell $(i+j\text{ even})$ is a Black cell $(i+j\text{ odd})$, eliminating read-write dependencies within each color sweep.
   </details>
