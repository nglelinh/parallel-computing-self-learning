---
layout: post
title: "Memory modules, interleaving, bank conflicts"
chapter: '03'
order: 1
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "How hardware splits memory into independent banks and the power-of-two stride trap."
---

## Memory Banks and Low-Order Interleaving

To scale bandwidth beyond a single DRAM chip's row-cycle latency, memory systems partition storage into $B$ independent **Memory Banks** mapped via $\text{bank}(a) = a \bmod B$.

- **Stride-1 access** distributes consecutive words across all $B$ banks for peak throughput.
- **Power-of-2 strides** sharing factors with $B$ concentrate traffic onto $B / \gcd(\text{stride}, B)$ banks, causing severe **Bank Conflicts** (and Set-Associative Cache Thrashing on CPUs).

![Memory interleaving enables conflict-free stride-1 access across banks]({{ site.baseurl }}/public/images/diagrams/svg/03_01_bank_interleaving.svg)

## Exercises

1. **Active banks**: On a 16-bank system, how many banks are utilized for `stride = 1, 3, 4, 8, 16`?
   <details><summary>Suggested solution</summary>
   $16 / \gcd(\text{stride}, 16)$: 16, 16, 4, 2, and 1 bank respectively.
   </details>
