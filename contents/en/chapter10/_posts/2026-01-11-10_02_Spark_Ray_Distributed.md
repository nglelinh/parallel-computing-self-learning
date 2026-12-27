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

## The Problem: Disk-Bound Batch Engines Cannot Serve Iterative or Stateful AI

Hadoop's disk barriers cripple iterative workloads, while rigid batch dataflows struggle with asynchronous reinforcement learning, hyperparameter sweeps, and stateful GPU model serving.

## Core Solution Idea: In-Memory Lineage DAGs (Spark) and Dynamic Tasks/Actors (Ray)

1. **Apache Spark**: Keeps working sets in **RAM** as immutable **RDDs / DataFrames** and achieves fault tolerance via **Lineage DAGs** (recomputing lost partitions on demand) while pipelining narrow transformations (`map`, `filter`) without shuffles.
2. **Ray**: Generalizes distributed Python with stateless **`@ray.remote` Tasks** and stateful **Actors** (e.g., persistent GPU workers) backed by a zero-copy shared object store.

![Spark DAG vs Ray Tasks and Actors]({{ site.baseurl }}/public/images/diagrams/svg/10_02_spark_vs_ray.svg)

## Self-Check

1. Which Spark transformations trigger a network Shuffle: narrow (`map`, `filter`) or wide (`groupBy`, `join`)?
2. Why is a stateful **Ray Actor** better suited than a stateless MapReduce task for serving a 40 GB LLM?
