---
layout: post
title: "Speedup, efficiency, Amdahl's law"
chapter: '02'
order: 1
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Why scaling from 1 to 1,000 cores may yield only 10x speedup—unwrapping Amdahl's Law."
---

An engineering team parallelizes 90% of a program onto a 1,000-core accelerator expecting 500x speedup—yet observes **under 10x**! **The problem:** the remaining 10% serial portion (I/O, setup, barriers) never shrinks and dominates total runtime.

## Core Idea of the Solution

**Gene Amdahl's insight (1967):** Normalize serial time $T_1 = 1$ into a serial fraction $(1-p)$ and a parallelizable fraction $p$. On $P$ cores, only $p$ shrinks to $p/P$ while $(1-p)$ stays fixed. Thus, to unlock high speedup, **attack the serial bottleneck $(1-p)$ first** rather than throwing more cores at the problem.

![Amdahl's Law speedup curves capped by the serial fraction (1 − p)]({{ site.baseurl }}/public/images/diagrams/svg/02_01_amdahl_law_curves.svg)
*Amdahl's Law speedup curves capped by the serial fraction (1 − p)*

<div class="textbook-theorem" markdown="1">
**Amdahl’s Law (Strong Scaling).** For parallel fraction $p \in [0, 1]$ and $P$ processors:
$$
S(P) = \frac{T_1}{T_P} = \frac{1}{(1 - p) + \dfrac{p}{P}} \le \frac{1}{1 - p}, \qquad E(P) = \frac{S(P)}{P}.
$$
</div>

## Concrete Numbers Walkthrough

For $p = 0.90$:
- $P = 8$: $S(8) = 1/(0.10 + 0.90/8) = 4.71\times$, efficiency $E(8) = 58.8\%$.
- $P = 1000$: $S(1000) = 9.91\times$ (efficiency plunges below $1\%$!).


{% include interactive-frame.html path="interactives/chapter02/amdahl_gustafson.html" title="Interactive: Amdahl's Law vs. Gustafson's Law" height="460px" %}


{% include reel.html src="amdahl-speedup.mp4" caption="Video animation: Amdahl's Law and the 1/s speedup ceiling" %}

## Self-Check Exercises

1. To achieve $S(64) \ge 32\times$ on 64 cores, what is the maximum allowed serial fraction $(1-p)$?
2. How can real benchmarks occasionally exhibit *super-linear speedup* ($S(P) > P$)?

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. $(1-p) + p/64 \le 1/32 \implies 1-p \le 1/63 \approx 1.59\%$.
2. Splitting the dataset across $P$ cores lets each core's working set fit inside its private L2/L3 cache, eliminating DRAM misses.

</details>
