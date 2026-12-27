---
layout: post
title: "Apache Spark and Ray: In-Memory DAGs and Dynamic AI Compute"
chapter: '10'
order: 2
lang: en
categories: [chapter10]
lesson_type: required
excerpt: "How Spark achieves 10–100x speedups over Hadoop via in-memory Lineage DAGs, and how Ray unlocks stateful, dynamic GPU workloads for modern AI."
---

## Apache Spark (In-Memory DAGs) vs. Ray (Tasks & Stateful Actors)

**Apache Spark** pipelines **Narrow** transformations (`map`, `filter`) in RAM and minimizes network shuffles on **Wide** transformations (prefer `reduceByKey` over `groupByKey`). **Ray** adds fine-grained millisecond **Tasks** and stateful **Actors** (e.g., GPU model workers, replay buffers) tailored to modern distributed AI and RL.

![Spark DAG vs Ray Tasks and Actors]({{ site.baseurl }}/public/images/diagrams/svg/10_02_spark_vs_ray.svg)

## Exercises

1. **Why prefer `reduceByKey` over `groupByKey` in Spark?**
   <details><summary>Suggested solution</summary>
   `reduceByKey` performs map-side local aggregation before the network shuffle, slashing network I/O and preventing executor OOMs.
   </details>
