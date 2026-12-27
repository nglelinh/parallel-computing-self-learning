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

A single memory module cannot serve 4 or 32 simultaneous requests in one cycle. **The problem:** how to deliver parallel bandwidth without prohibitively expensive multi-ported SRAM/DRAM?

## Core Idea of the Solution

**The Interleaving Idea:** Split memory into $B$ independent **banks** and stripe consecutive words round-robin (`bank = addr mod B`). Stride-1 accesses naturally fan out across all $B$ banks in parallel! Conversely, a stride that is a multiple of $B$ (e.g., power-of-two matrix columns like `1024`) slams every thread into **one bank**, serializing into a **bank conflict**.

![Memory interleaving enables conflict-free stride-1 access across banks]({{ site.baseurl }}/public/images/diagrams/svg/03_01_bank_interleaving.svg)
*Memory interleaving enables conflict-free stride-1 access across banks*

<div class="textbook-statement" markdown="1">
**Padding Trick.** For column accesses on a power-of-two width $N = 2^k$ (e.g., 32 banks in GPU shared memory), pad the row width to $N+1 = 33$: since $\gcd(33, 32) = 1$, every column element maps to a distinct bank.
</div>

```cpp
// Mảng 32x32 trên Shared Memory: cột bị 32-way bank conflict
// Thêm 1 cột đệm -> 0 bank conflict!
__shared__ float tile[32][33];
```

## Concrete Numbers Walkthrough

With $B = 32$ banks: in `tile[32][32]`, `tile[r][0]` maps to bank `(32*r) mod 32 = 0` (32-way conflict!). In `tile[32][33]`, `(33*r) mod 32 = r`—all 32 banks served in 1 cycle.

## Self-Check Exercises

1. With 8 banks, how many distinct banks do `A[0], A[2], ..., A[14]` (stride-2) hit, and what is the conflict degree?
2. Why is stride-3 conflict-free with 8 banks?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. They hit only the 4 even banks `{0, 2, 4, 6}`, 2 requests each ⇒ 2-way conflict.
2. Because $\gcd(3, 8) = 1$, multiplying by $3 \pmod 8$ permutes all 8 banks.

</details>
