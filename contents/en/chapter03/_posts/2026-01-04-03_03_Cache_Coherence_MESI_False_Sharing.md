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

## MESI Cache Coherence and False Sharing

Each CPU core maintains private L1/L2 caches kept coherent in **64-byte Cache Line** units via protocols like **MESI** (**M**odified, **E**xclusive, **S**hared, **I**nvalid). Before writing to a Shared line, a core broadcasts an **RFO / Invalidate** (~40–60 ns), forcing all other cores' copies to **I**.

**False Sharing** occurs when independent variables written by different cores happen to share the same 64-byte cache line—causing continuous MESI ping-pong that serializes parallel threads.

![MESI 4-state coherence protocol and False Sharing on a 64-byte cache line]({{ site.baseurl }}/public/images/diagrams/svg/03_03_mesi_false_sharing.svg)

{% include interactive-frame.html path="interactives/chapter03/cpu_viz_false_sharing.html?lang=en" title="CPU Viz Simulator: False Sharing & MESI Ping-Pong (Packed vs alignas(64))" description="Watch 4 CPU cores fight over cache line 0x1000 with RFO invalidations (+45 ns) vs alignas(64) padded counters (+2 ns L1 hits)." height="600px" %}

{% include interactive-frame.html path="interactives/chapter03/false_sharing.html" title="Interactive: Cache Line False Sharing (MESI)" height="430px" %}

{% include reel.html src="false-sharing.mp4" caption="Video animation: 64B Cache Line False Sharing and the alignas(64) fix" %}

### Fixing False Sharing

Accumulate in thread-local registers first, or isolate hot counters onto separate cache lines via `struct alignas(64) PaddedCounter { long long count = 0; };`.

## Exercises

1. **MESI state trace**: Core 0 reads `x` (alone), Core 1 reads `x`, then Core 1 writes `x = 5`. Give `(Core0, Core1)` states after each step.
   <details><summary>Suggested solution</summary>
   `(E, I)` → `(S, S)` → `(I, M)`.
   </details>
