---
layout: post
title: "Prefix Sum (Scan): Hillis–Steele vs. Blelloch Algorithms"
chapter: '07'
order: 2
lang: en
categories: [chapter07]
lesson_type: required
excerpt: "Breaking an apparently serial recurrence to power parallel stream compaction and Radix Sort with the O(N) work-efficient Blelloch scan."
---

## Parallel Prefix Sum (Scan): Hillis–Steele vs. Work-Efficient Blelloch

Exclusive Scan powers GPU **Stream Compaction**, **Radix Sort**, and sparse matrix construction. While **Hillis–Steele** uses $O(n \log n)$ work (ideal inside a 32-lane warp via `__shfl_up_sync`), **Blelloch Scan** executes an **Up-Sweep** followed by a **Down-Sweep** in $2(n-1) = O(n)$ work.

![Blelloch Exclusive Prefix Scan]({{ site.baseurl }}/public/images/diagrams/svg/07_02_blelloch_prefix_scan.svg)

{% include interactive-frame.html path="interactives/chapter07/prefix_scan_tree.html" title="Interactive: Blelloch Exclusive Prefix Scan" height="400px" %}

{% include reel.html src="prefix-scan.mp4" caption="Video animation: Work-Efficient Blelloch Exclusive Prefix Scan" %}

## Exercises

1. **Stream compaction trace**: Compute the binary mask and Exclusive Scan output positions for `[3, 0, 5, 0, 0, 2, 7]`.
   <details><summary>Suggested solution</summary>
   Mask `[1,0,1,0,0,1,1]` → Exclusive Scan `[0,1,1,2,2,2,3]` → compacted output `[3, 5, 2, 7]`.
   </details>
