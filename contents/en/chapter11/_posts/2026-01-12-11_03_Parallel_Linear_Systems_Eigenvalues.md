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

## The Problem: Fast-Converging Solvers Introduce Serial Data Dependencies

For large linear systems $Ax = b$, **Jacobi** is trivially parallel (using only previous-step values $x^{(k)}$) but converges slowly, whereas **Gauss–Seidel** converges twice as fast yet couples each unknown sequentially to its neighbors.

## Core Solution Idea: Red–Black Checkerboard Coloring & Parallel Power Iteration

On a 5-point 2D grid, every **Red** cell touches only **Black** neighbors and vice versa. Updating all Red cells in parallel followed by all Black cells achieves **Gauss–Seidel convergence at Jacobi parallelism**.

![Parallel Jacobi and Red-Black Gauss-Seidel]({{ site.baseurl }}/public/images/diagrams/svg/11_03_jacobi_redblack_eigen.svg)

For dominant eigenvalues (such as **PageRank**), **Power Iteration** $v^{(k+1)} = Av^{(k)} / \|Av^{(k)}\|$ reduces directly to parallel matrix-vector multiplication plus an `Allreduce` norm.

## Self-Check

1. Why do 2 colors suffice for a 5-point stencil, whereas a 9-point stencil (including diagonals) requires 4 colors?
2. Which operation in Power Iteration requires an `MPI_Allreduce`?
