---
layout: post
title: "Cache coherence, the MESI protocol, false sharing"
chapter: '03'
order: 3
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "The silent performance killer: two threads writing completely separate variables still thrash on the same 64-byte cache line."
---

You allocate `long count[4]` so each thread only writes `count[tid]`—zero race conditions! Yet 4 threads run **4–8x slower** than 1 thread! **The problem:** hardware enforces coherence at **64-byte cache-line granularity**. All four elements sit on the same cache line, so every write by Core 0 forces **MESI** to invalidate Cores 1–3, creating cache-line ping-pong known as **False Sharing**.

## Core Idea of the Solution

**Core solution ideas:** Keep per-thread writes off the same cache line:

1. **Local stack/register accumulator (best):** Accumulate into `long local = 0;` throughout the loop, then write back once at the end.
2. **64-byte padding (`alignas(64)`):** Pad each per-thread struct to 64 bytes so every core holds its line exclusively in state `M`.

![MESI 4-state coherence protocol and False Sharing on a 64-byte cache line]({{ site.baseurl }}/public/images/diagrams/svg/03_03_mesi_false_sharing.svg)
*MESI 4-state coherence protocol and False Sharing on a 64-byte cache line*

<div class="textbook-definition" markdown="1">
**MESI Protocol.** Every cache line is in one of four states: **M** (*Modified*), **E** (*Exclusive*), **S** (*Shared*), or **I** (*Invalid*). Writing requires exclusive ownership (**M**), invalidating all peer copies.
</div>

```cpp
// SỬA FALSE SHARING: căn lề 64 byte (hoặc tốt hơn: dùng biến cục bộ!)
struct alignas(64) PaddedCounter {
    long value = 0;
};
PaddedCounter counts[8]; // Mỗi luồng nằm riêng trên 1 dòng cache 64B!
```

## Concrete Numbers Walkthrough

Incrementing $2 \times 10^8$ times across 4 cores: `long c[4]` (false sharing) takes $\approx 950\text{ ms}$; `alignas(64)` or a local accumulator drops it to $\approx 55\text{ ms}$ (**17x faster**!).


{% include interactive-frame.html path="interactives/chapter03/false_sharing.html" title="Interactive: Cache Line False Sharing (MESI)" height="430px" %}


{% include reel.html src="false-sharing.mp4" caption="Video animation: 64B Cache Line False Sharing and the alignas(64) fix" %}

## Self-Check Exercises

1. If two threads only **read** two variables on the same 64-byte cache line, does False Sharing occur?
2. Why does changing `long c[4]` to `std::atomic<long> c[4]` NOT fix False Sharing?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. **No!** Both caches stay in state **S (Shared)** indefinitely with zero invalidations.
2. `std::atomic` only ensures atomicity; all four variables still share one 64B cache line.

</details>

{% include interactive-frame.html path="interactives/chapter03/cpu_viz_false_sharing.html?lang=en" title="CPU Viz Simulator: False Sharing & MESI Ping-Pong (Packed vs alignas(64))" description="Watch 4 CPU cores fight over cache line 0x1000 with RFO invalidations (+45 ns) vs alignas(64) padded counters (+2 ns L1 hits)." height="600px" %}
