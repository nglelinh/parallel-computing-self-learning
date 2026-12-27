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

## Amdahl's Law: The Fixed-Problem Ceiling (Strong Scaling)

For a fixed workload where a fraction $s = 1 - p$ is strictly serial and $p$ is perfectly parallelizable across $N$ processors, execution time obeys:

$$S_{\text{Amdahl}}(N) = \frac{1}{s + \dfrac{1 - s}{N}} \le \frac{1}{s}$$

Even with 10,000 cores, a **5% serial bottleneck** ($s = 0.05$) permanently caps speedup at **$20\times$**.

![Amdahl's Law speedup curves capped by the serial fraction (1 − p)]({{ site.baseurl }}/public/images/diagrams/svg/02_01_amdahl_law_curves.svg)

{% include interactive-frame.html path="interactives/chapter02/amdahl_gustafson.html" title="Interactive: Amdahl's Law vs. Gustafson's Law" height="460px" %}

{% include reel.html src="amdahl-speedup.mp4" caption="Video animation: Amdahl's Law and the 1/s speedup ceiling" %}

## Practical Takeaways

- **Shrink $s$ before buying more cores**: Eliminating lock contention or serial I/O often beats quadrupling core count.
- **Overhead term**: Real systems add $T_{\text{overhead}}(N)$ (barriers, locks, network latency), so speedup eventually peaks and *declines* beyond an optimal $N^*$.
- **Superlinear speedup ($S(N) > N$)**: Occurs when splitting data across $N$ cores allows each partition to fit entirely inside aggregate L2/L3 cache.

## Exercises

1. **Maximum serial fraction**: To reach $S = 12\times$ on $N = 16$ cores, what is the largest allowable serial fraction $s$?
   <details><summary>Suggested solution</summary>
   $s = 16 / 720 \approx 2.22\%$.
   </details>

2. **Hardware vs. algorithm**: A 100 s program has 20 s serial and 80 s parallel work. Compare (A) upgrading from 8 to 32 cores vs. (B) keeping 8 cores and cutting serial time to 5 s.
   <details><summary>Suggested solution</summary>
   (A) $20 + 80/32 = 22.5\text{ s}$; (B) $5 + 80/8 = 15.0\text{ s}$ — cutting serial work wins decisively.
   </details>
