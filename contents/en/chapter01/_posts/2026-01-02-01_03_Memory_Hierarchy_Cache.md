---
layout: post
title: "Memory Hierarchy: Caches, Virtual Memory, and Array Layout"
chapter: '01'
order: 3
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "The CPU–RAM speed gap (Memory Wall) and how spatial and temporal locality rescue performance."
---

The defining paradox of modern computing is simple: **CPUs are blindingly fast, yet spend most of their time waiting on RAM**. A 3.3 GHz core completes a floating-point addition in under $0.3\text{ ns}$, whereas fetching a value from main DRAM takes $60\text{–}100\text{ ns}$. While the core stalls waiting for a single number from RAM, it could have executed **200 to 300 arithmetic operations**.

This widening gap between processor speed and memory latency/bandwidth is the **Memory Wall**. Ignoring cache behavior can easily make a 16-core parallel program run slower than a cache-friendly single-core loop.

## The Memory Hierarchy: Speed vs. Capacity

Semiconductor physics enforces a strict trade-off: fast SRAM (6 transistors/bit) is expensive and area-hungry, while dense DRAM (1 transistor + 1 capacitor/bit) is slow. Computer architects bridge the gap with a multi-level pyramid:

| Level | Technology | Typical Size | Latency (Cycles / Time) | Scope |
| :--- | :--- | :---: | :---: | :--- |
| **Registers** | Flip-flops | ~1–4 KB | **1 cycle** (~0.3 ns) | Private per core / thread |
| **L1 Cache** | SRAM | 32–64 KB | **~4 cycles** (~1 ns) | Private per core |
| **L2 Cache** | SRAM | 256 KB – 2 MB | **~12 cycles** (~4 ns) | Private per core |
| **L3 Cache (LLC)** | SRAM | 16 – 128 MB | **~40 cycles** (~15 ns) | Shared across CPU socket |
| **Main RAM** | DDR5 / HBM | 16 GB – 1 TB | **~200 cycles** (~70–100 ns) | Shared across node |

![Memory hierarchy pyramid: from registers (<1 ns) to DRAM (~80 ns) and SSD]({{ site.baseurl }}/public/images/diagrams/svg/01_03_memory_hierarchy.svg)
*Memory hierarchy pyramid: from registers (<1 ns) to DRAM (~80 ns) and SSD*

## The True Transfer Unit: 64-Byte Cache Lines

A CPU never fetches an isolated 4-byte `float` from RAM. Hardware always transfers an aligned **64-byte Cache Line** (16 `float`s or 8 `double`s on modern x86-64 and ARM64 CPUs). Performance therefore hinges on exploiting **two forms of locality**:

- **Spatial Locality:** Reading `a[i]` pulls `a[i+1] ... a[i+15]` into L1 for free. Unit-stride (**stride-1**) loops turn the next 15 accesses into instant L1 hits; striding by 16 floats misses every single time, wasting $93.75\%$ of memory bandwidth.
- **Temporal Locality:** Reuse data already loaded into L1/L2 before it gets evicted — the core principle behind **Cache Blocking / Tiling** in matrix multiplication (Chapters 07–08).

<div class="textbook-theorem" markdown="1">
**Average Memory Access Time (AMAT).** Given hit time $t_{\text{hit}}$, miss rate $m \in [0, 1]$, and miss penalty $t_{\text{miss}}$:
$$
\text{AMAT} = t_{\text{hit}} + m \cdot t_{\text{miss}}.
$$
With $t_{\text{hit}} = 1\text{ ns}$ and $t_{\text{miss}} = 80\text{ ns}$, cutting $m$ from $10\%$ down to $1\%$ drops AMAT from $9\text{ ns}$ to $1.8\text{ ns}$ — a **$5\times$ speedup** before adding a single extra core.
</div>

## Code Comparison: Row-Major vs. Column-Major & AoS vs. SoA

In C/C++ (**Row-Major** layout), swapping two loop headers alone changes runtime by **5–10×**:

```cpp
// SLOW (Column-major): jumps by N elements per step -> continuous cache misses
double sum_bad = 0.0;
for (int j = 0; j < N; ++j)
    for (int i = 0; i < N; ++i)
        sum_bad += A[i * N + j];

// FAST (Row-major, stride-1): uses all 8 doubles per 64B line + hardware prefetcher
double sum_good = 0.0;
for (int i = 0; i < N; ++i)
    for (int j = 0; j < N; ++j)
        sum_good += A[i * N + j];
```

Similarly, choosing **Structure of Arrays (SoA)** over **Array of Structures (AoS)** maximizes both cache-line utilization and SIMD/GPU vector loads:

```cpp
// AoS: [x0, y0, z0, x1, y1, z1, ...] -> Updating x alone wastes 2/3 of each cache line
struct ParticleAoS { float x, y, z; };

// SoA: [x0, x1, x2, ...] [y0, y1, y2, ...] -> 100% cache-line efficiency & direct AVX loads
struct ParticlesSoA { float *x, *y, *z; };
```

## Virtual Memory and the TLB Pitfall

Every process operates on a contiguous **virtual address space** translated into physical 4 KB pages by the MMU. To avoid walking multi-level page tables in RAM on every load, CPUs cache recent translations in the **TLB (Translation Lookaside Buffer)**. Random pointer chasing across gigabytes of memory triggers both **Cache Misses** and **TLB Misses**, compounding stalls dramatically.

### Step-by-Step Interactive Walkthrough

{% include interactive-frame.html path="interactives/chapter01/memory_hierarchy_walkthrough.html?lang=en" title="Step-by-Step Walkthrough: Memory Hierarchy & Cache Hit vs Miss" height="500px" %}

## Self-Check Exercises

1. Compute AMAT for $t_{\text{hit}} = 2\text{ ns}$, $t_{\text{miss}} = 100\text{ ns}$, and a $96\%$ hit rate. What minimum hit rate is required to achieve $\text{AMAT} \le 3\text{ ns}$?
2. For a two-level cache with $t_{L1} = 1\text{ ns}$ ($m_{L1} = 8\%$), $t_{L2} = 8\text{ ns}$ ($m_{L2} = 25\%$), and $t_{\text{RAM}} = 80\text{ ns}$, compute $\text{AMAT} = t_{L1} + m_{L1}(t_{L2} + m_{L2} \cdot t_{\text{RAM}})$.
3. A `double` (8B) array is traversed with `stride = 4`. What fraction of each 64-byte cache line is actually used?
4. When does **SoA** outperform **AoS**, and when might **AoS** be preferable?

<details markdown="1">
<summary><strong>Detailed Solution Hints</strong></summary>

1. $m = 0.04 \implies \text{AMAT} = 2 + 0.04 \times 100 = 6\text{ ns}$. For $\text{AMAT} \le 3\text{ ns}$, $m \le 0.01 \implies$ hit rate $\ge 99\%$.
2. $\text{AMAT} = 1 + 0.08 \times (8 + 0.25 \times 80) = 1 + 0.08 \times 28 = 3.24\text{ ns}$.
3. Each 64B line holds 8 `double`s. Stride-4 reads only 2 of the 8 elements ⇒ $25\%$ utilization ($75\%$ wasted bandwidth).
4. **SoA** wins for SIMD/GPU and bulk loops touching a subset of fields; **AoS** can be better for random single-record lookups that always read all fields of one object together in a single cache line.

</details>

{% include interactive-frame.html path="interactives/chapter01/cpu_viz_aos_soa.html?lang=en" title="CPU Viz Simulator: AoS vs SoA across 4 Cores & 64B Cache Lines" description="Toggle between AoS and SoA to watch live L1 misses (+60 ns), RAM bandwidth waste, and synchronized C++ loop execution." height="600px" %}
