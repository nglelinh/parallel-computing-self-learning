---
layout: post
title: "for, schedule, reduction"
chapter: '05'
order: 2
lang: en
categories:
- chapter05
lesson_type: required
excerpt: "One-line loop parallelization, choosing the right schedule, and lock-free aggregation with `reduction`."
---

Parallelizing a `for` loop immediately hits two hurdles: (1) accumulating `sum += f(i)` causes a data race while `#pragma omp critical` kills performance; (2) uneven iteration costs (e.g., triangular loops) cause severe load imbalance under default static slicing.

## Core Idea of the Solution

**OpenMP's solution ideas:**

- **`reduction(+:sum)`:** The compiler allocates a private accumulator per thread (zero contention, zero false sharing) and combines the $P$ partial results once at the end.
- **`schedule(kind, chunk)`:** Use `static` for uniform loops (lowest overhead), and `dynamic, chunk` or `guided` when per-iteration work varies sharply.

![Comparing OpenMP loop schedules: static, dynamic, and guided]({{ site.baseurl }}/public/images/diagrams/svg/05_02_openmp_schedules.svg)
*Comparing OpenMP loop schedules: static, dynamic, and guided*

<div class="textbook-statement" markdown="1">
**Legal `#pragma omp parallel for` loops.** Iteration count must be known on entry and there must be **no loop-carried dependencies** (e.g., `a[i] = a[i-1] + 1`).
</div>

```cpp
// Tính gần đúng số Pi bằng tích phân hình thang — 1 dòng OpenMP chuẩn mực
double sum = 0.0, step = 1.0 / N;
#pragma omp parallel for schedule(static) reduction(+:sum)
for (long i = 0; i < N; ++i) {
    double x = (i + 0.5) * step;
    sum += 4.0 / (1.0 + x * x);
}
double pi = step * sum;
```

## Concrete Numbers Walkthrough

Computing $\pi$ for $N = 10^8$ on 8 cores: `#pragma omp critical` takes $4.2\text{ s}$ ($15\times$ slower than serial!); `reduction(+:sum)` finishes in $0.038\text{ s}$ (**$7.4\times$ speedup**!).

## Self-Check Exercises

1. For an upper-triangular nested loop (`j` from `i` to `N`), should you pick `schedule(static)` or `schedule(guided)`? Why?
2. When is `collapse(2)` useful?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. `schedule(guided)` (or cyclic `static, 1`), since early rows do $O(N)$ work while late rows do $O(1)$.
2. When the outer loop has too few iterations for all cores, `collapse(2)` flattens two nested loops into one larger iteration space.

</details>
