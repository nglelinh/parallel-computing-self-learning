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

## A Recurrence That Looks Inherently Sequential

Given $a = [a_0, \dots, a_{n-1}]$, an **exclusive scan** computes $y_i = \sum_{j < i} a_j$ (e.g., `[3, 1, 7, 0]` $\to$ `[0, 3, 4, 11]`). Because $y_i = y_{i-1} + a_{i-1}$, each output appears to depend on the previous one. Yet scan is the backbone of stream compaction, parallel memory allocation, and GPU Radix Sort.

## Trading Work vs. Span via the Two-Phase Blelloch Tree

Two classic algorithms solve scan in $O(\log N)$ depth:
1. **Hillis–Steele**: finishes in $\log_2 N$ steps, but performs **$O(N \log N)$** additions—doing 20x wasted work for $N = 10^6$!
2. **Blelloch (Work-Efficient)**: uses a balanced binary tree in two phases with only **$2(N - 1) = O(N)$** total additions and $2\log_2 N$ depth:
   - **Up-Sweep (Reduce)**: accumulate partial sums upward to the root.
   - **Zero the root**, then **Down-Sweep**: propagate sums downward; each left child takes its parent's value, and each right child takes `old_left_child + parent`.

![Blelloch Exclusive Prefix Scan]({{ site.baseurl }}/public/images/diagrams/svg/07_02_blelloch_prefix_scan.svg)

## Killer Application: Lock-Free Stream Compaction

To filter positive elements from `A` into a dense array `Out` in parallel:
1. Mark `flag[i] = (A[i] > 0) ? 1 : 0`.
2. Run **Exclusive Scan** on `flag` to obtain exact destination indices `pos`.
3. Every thread with `flag[i] == 1` writes `Out[pos[i]] = A[i]`—**zero atomics required**.


{% include interactive-frame.html path="interactives/chapter07/prefix_scan_tree.html" title="Interactive: Blelloch Exclusive Prefix Scan" height="400px" %}


{% include reel.html src="prefix-scan.mp4" caption="Video animation: Work-Efficient Blelloch Exclusive Prefix Scan" %}

## Self-Check

1. Trace Blelloch's algorithm by hand on `[2, 4, 1, 3]` (after Up-Sweep, after zeroing root, and after Down-Sweep).
2. Why does Blelloch beat Hillis–Steele on large GPU arrays ($N = 10^7$) despite taking twice as many synchronization steps?
