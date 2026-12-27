---
layout: post
title: "Review of C/C++, arrays and memory layout"
chapter: '00'
order: 3
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "Why two loops computing the exact same matrix result can differ by 5–10x in speed due to memory layout."
---

## RAM Is a Flat 1D Byte Array

Physical RAM is a linear sequence of bytes. How you lay out multidimensional data determines your **Cache Hit Rate**—frequently causing a **5–20× speedup** even on a single CPU core before adding any threads.

![2D array layout in RAM: Row-Major (C/C++) versus Column-Major]({{ site.baseurl }}/public/images/diagrams/svg/00_02_row_vs_col_major.svg)

## Row-Major vs. Column-Major Traversal

In C/C++ (Row-Major), element $A[i][j]$ of an $M \times N$ matrix sits at linear offset $i \times N + j$. Traversing row-by-row (`j` innermost) achieves unit stride (8 useful `double`s per 64B cache line), whereas column-by-column traversal (`i` innermost) strides by $8N$ bytes and misses cache on every single access:

```cpp
// FAST (stride-1 Row-Major)
double sum_row_major(const std::vector<double>& A, int M, int N) {
    double s = 0.0;
    for (int i = 0; i < M; ++i)
        for (int j = 0; j < N; ++j)
            s += A[(size_t)i * N + j];
    return s;
}
```

## Flat Contiguous Arrays vs. `vector<vector<double>>`

Always prefer a flat `std::vector<double>(M * N)` over `std::vector<std::vector<double>>`:
- Single contiguous heap allocation instead of $M + 1$ fragmented allocations.
- Zero double-pointer indirection; friendly to hardware prefetchers and TLB.
- Directly passable as `A.data()` to `cudaMemcpy`, `MPI_Send`, and BLAS/LAPACK.

## Struct Alignment, `alignas(64)`, and `__restrict__`

- Order struct fields from largest to smallest (`double`, `int`, `char`) to minimize compiler padding.
- Use `alignas(64)` to align hot structs to 64-byte cache-line boundaries.
- Annotate non-overlapping pointer arguments with `__restrict__` so the compiler can safely auto-vectorize loops.

## Exercises

1. **Struct padding**: Compare `sizeof` for `struct S1 { char a; double b; char c; };` vs `struct S2 { double b; char a; char c; };`.
   <details><summary>Suggested solution</summary>
   `S1` is 24 bytes; `S2` is 16 bytes (33% smaller).
   </details>

2. **3D tensor indexing**: Write the Row-Major linear index for $(d, r, c)$ in a $D \times H \times W$ tensor.
   <details><summary>Suggested solution</summary>
   `(d * H + r) * W + c` with `c` in the innermost loop.
   </details>

3. **Loop interchange (`i-k-j`)**: Why is `i-k-j` matrix multiplication 5–10× faster than `i-j-k` on CPUs?
   <details><summary>Suggested solution</summary>
   In `i-k-j`, `A[i][k]` stays in a register while both `B[k][j]` and `C[i][j]` stream with unit stride in the innermost `j` loop.
   </details>
