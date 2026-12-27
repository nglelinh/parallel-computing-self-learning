---
layout: post
title: "Why use parallel systems: speed, memory, distributed processing"
chapter: '01'
order: 1
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "The 2004 Power Wall and the three engineering drivers behind parallel computing."
---

Before 2004, doubling software speed simply meant waiting 18 months for a higher-clock CPU. However, dynamic chip power scales as $P \propto C V^2 f$, and voltage $V$ stopped scaling due to leakage current. Around 4 GHz, single cores hit a thermal ceiling—the **Power Wall**.

## Core Idea of the Solution

**Hardware solution idea:** Replace one hot core at frequency $f$ and voltage $V$ with multiple cores at $0.7f$ and $0.7V$. Because $V^2 f$ drops cubically ($0.7^3 \approx 0.34$), total throughput rises within the same power envelope. Beyond raw speed, parallel systems also aggregate **memory capacity** (multi-GPU VRAM for huge models) and handle **inherently distributed** data.

![Single-core frequency hitting the Power Wall (~2004) and the shift to multicore and GPUs]({{ site.baseurl }}/public/images/diagrams/svg/01_01_power_wall_multicore.svg)
*Single-core frequency hitting the Power Wall (~2004) and the shift to multicore and GPUs*

<div class="textbook-statement" markdown="1">
**CMOS Dynamic Power.** $P_{\text{dyn}} = \alpha C V^2 f$. Reducing frequency and voltage by $20\%$ per core cuts per-core power nearly in half ($0.8^3 = 0.512$), enabling twice as many cores within the same thermal envelope.
</div>

## Concrete Numbers Walkthrough

A 70B-parameter model in FP16 requires $70 \times 10^9 \times 2\text{ B} = 140\text{ GB}$ for weights alone—exceeding a single 80 GB GPU and mandating multi-GPU parallelism for memory capacity alone.

## Self-Check Exercises

1. If both $V$ and $f$ drop by $30\%$ (to $0.7\times$), what fraction of dynamic power remains per core?
2. Name two workloads that require parallel systems primarily for **memory capacity**, not just speed.

<details markdown="1">
<summary><strong>Solution Hints</strong></summary>

1. $0.7^3 = 0.343$ ($34.3\%$ of original power).
2. Training/serving 100B+ parameter LLMs; global climate simulations on billion-cell 3D grids.

</details>
