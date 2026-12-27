---
layout: post
title: "Memory hierarchy: cache, virtual memory, array storage"
chapter: '01'
order: 3
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "The CPU–RAM speed gap (Memory Wall) and how spatial and temporal locality rescue performance."
---

A modern CPU core executes a floating-point op in under $0.3\text{ ns}$, yet a DRAM fetch takes $60\text{–}100\text{ ns}$—stalling the core for **200–300 wasted operations**. This is the **Memory Wall**.

## Core Idea of the Solution

**Core solution idea:** Place small, fast caches (L1, L2, L3) next to each core and write algorithms that exploit two kinds of **locality**:

- **Temporal locality:** Recently used data will be reused soon (keep it hot in cache via *blocking/tiling*).
- **Spatial locality:** Neighboring addresses will be accessed next (hardware loads full 64-byte cache lines—use stride-1 loops!).

![Memory hierarchy pyramid: from registers (<1 ns) to DRAM (~80 ns) and SSD]({{ site.baseurl }}/public/images/diagrams/svg/01_03_memory_hierarchy.svg)
*Memory hierarchy pyramid: from registers (<1 ns) to DRAM (~80 ns) and SSD*

<div class="textbook-theorem" markdown="1">
**Average Memory Access Time (AMAT).** Given hit latency $t_{\text{hit}}$, miss rate $m$, and miss penalty $t_{\text{miss}}$:
$$
\text{AMAT} = t_{\text{hit}} + m \cdot t_{\text{miss}}.
$$
Cutting $m$ from $10\%$ to $1\%$ ($t_{\text{hit}} = 1\text{ ns}, t_{\text{miss}} = 80\text{ ns}$) drops AMAT from $9\text{ ns}$ to $1.8\text{ ns}$ (**5x faster**!).
</div>

## Concrete Numbers Walkthrough

Striding through a 4B `int` array with `stride = 16` (64B) lands on a new cache line every load ($m \approx 100\%$), wasting $15/16$ of DRAM bandwidth.

## Self-Check Exercises

1. Compute AMAT for $t_{\text{hit}} = 2\text{ ns}$, $t_{\text{miss}} = 100\text{ ns}$, and a $96\%$ hit rate.
2. Between Array-of-Structs (AoS) and Struct-of-Arrays (SoA), which gives better spatial locality when scanning only field `x`?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. $m = 0.04 \implies \text{AMAT} = 2 + 0.04 \times 100 = 6\text{ ns}$.
2. **SoA**, because all `x[i]` values sit contiguously without `y, z` padding between them.

</details>


### Step-by-Step Interactive Walkthrough

{% include interactive-frame.html path="interactives/chapter01/memory_hierarchy_walkthrough.html?lang=en" title="Step-by-Step Walkthrough: Memory Hierarchy & Cache Hit vs Miss" height="500px" %}
