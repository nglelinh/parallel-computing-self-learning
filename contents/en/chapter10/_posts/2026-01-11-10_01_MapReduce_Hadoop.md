---
layout: post
title: "MapReduce and Hadoop: Fault-Tolerant Big Data Processing"
chapter: '10'
order: 1
lang: en
categories: [chapter10]
lesson_type: required
excerpt: "Why commodity 5000-node clusters fail daily and how MapReduce solves fault tolerance and network bottlenecks via data locality and pure Map/Reduce tasks."
---

## The Problem: On a 5,000-Node Commodity Cluster, Failures Are Routine

In traditional MPI, a single dead node aborts the entire job. Meanwhile, streaming petabytes of logs across the network to separate compute servers saturates datacenter switches.

## Core Solution Idea: Move Compute to Data + Pure Functional Map & Reduce

Google's **MapReduce (2004)** and **Hadoop/HDFS** pair two ideas:
1. **Data Locality**: Replicate 128 MB file blocks across storage nodes and schedule tasks on the exact machines holding those blocks.
2. **Automatic Fault Tolerance**: Express jobs as stateless `Map(k1, v1) -> list(k2, v2)` and `Reduce(k2, list(v2)) -> list(v3)` stages bridged by **Shuffle & Sort**. If any worker crashes, the scheduler simply re-runs that partition elsewhere.

![MapReduce Pipeline]({{ site.baseurl }}/public/images/diagrams/svg/10_01_mapreduce_shuffle.svg)

## The Key Limitation

MapReduce materializes intermediate outputs to **disk** between jobs. For iterative ML algorithms scanning the same dataset 50 times, disk I/O becomes the dominant bottleneck.

## Self-Check

1. In WordCount, how does a local **Combiner** reduce network traffic during Shuffle?
2. Why does MapReduce excel at single-pass ETL yet struggle with multi-epoch machine learning?
