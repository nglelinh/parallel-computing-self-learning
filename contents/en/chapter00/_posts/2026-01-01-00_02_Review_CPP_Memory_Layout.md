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

Beginners often picture a 2D array `A[i][j]` as a geometric grid where row-first and column-first traversals cost the same. In hardware, **RAM is a 1D strip of bytes**. Traversing against the storage order triggers cache misses on every access, stalling the CPU for hundreds of cycles and slowing the exact same arithmetic by 5–10x.

## Core Idea of the Solution

**Core solution idea:** Allocate 2D matrices as **one contiguous 1D buffer** `A[i * cols + j]` and keep the last index `j` (`stride-1`) in the innermost loop. When the CPU fetches one 64-byte cache line (8 `double`s), the next 7 elements arrive in L1 cache for free.

![2D array layout in RAM: Row-Major (C/C++) versus Column-Major]({{ site.baseurl }}/public/images/diagrams/svg/00_02_row_vs_col_major.svg)
*2D array layout in RAM: Row-Major (C/C++) versus Column-Major*

<div class="textbook-definition" markdown="1">
**Row-Major Layout (C/C++).** Element $(i, j)$ of an $M \times N$ matrix resides at linear offset $\text{offset}(i, j) = i \cdot N + j$. Consecutive row elements are stride-1; consecutive column elements are stride-$N$.
</div>

```cpp
// TỐT: duyệt theo hàng (stride-1, tận dụng toàn bộ cache line 64B)
double sum = 0.0;
for (int i = 0; i < N; ++i)
    for (int j = 0; j < N; ++j)
        sum += A[i * N + j];
```

## Concrete Numbers Walkthrough

For a $4096 \times 4096$ `double` matrix ($128\text{ MB}$), the `i-j` loop (stride-1) fetches $16.7\text{M}/8 \approx 2.1\text{M}$ cache lines. The `j-i` loop (stride-4096 = $32\text{ KB}$) misses on nearly every element, amplifying memory traffic by nearly $8\times$.

## Self-Check Exercises

1. Compute the linear offset of `A[3][5]` in a $10 \times 8$ Row-Major matrix.
2. With 4-byte `float` elements and 64-byte cache lines, how many contiguous elements does one cache-line fetch bring in?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. $\text{offset} = 3 \times 8 + 5 = 29$.
2. $64 / 4 = 16$ contiguous `float` elements.

</details>
