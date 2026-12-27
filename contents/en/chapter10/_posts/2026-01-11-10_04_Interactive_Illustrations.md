---
layout: post
title: "Interactive Illustrations — Chapter 10"
chapter: '10'
order: 4
lang: en
categories: [chapter10]
lesson_type: optional
excerpt: "Visual explorations and interactive simulations for Chapter 10."
---

This page gathers the visual diagrams and interactive explorations for Chapter 10:

- **Interactive Ring-AllReduce**: step through Reduce-Scatter and AllGather chunks around a GPU ring.
- **3D Parallelism**: balance VRAM limits against interconnect bandwidth.

Experiment by varying the process count $P$, message payload, or network latency to build intuition for real communication overhead.

{% include interactive-frame.html path="interactives/chapter10/ring_allreduce.html" title="Interactive: Ring-AllReduce GPU Ring Visualizer" height="450px" %}
