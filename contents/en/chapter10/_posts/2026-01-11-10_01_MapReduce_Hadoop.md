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

## MapReduce: Data Locality, Shuffle Bottlenecks, and Fault Tolerance

MapReduce schedules computation directly onto nodes storing HDFS blocks (`Map` → local `Combiner` → network `Shuffle & Sort` → `Reduce`), transparently restarting failed tasks. Its primary bottlenecks are disk materialization between jobs and **key skew** overloading a single reducer.

![MapReduce Pipeline]({{ site.baseurl }}/public/images/diagrams/svg/10_01_mapreduce_shuffle.svg)

## Exercises

1. **Combiner validity**: Why can `Sum` use the Reducer directly as a Combiner, while naive `Average` cannot?
   <details><summary>Suggested solution</summary>
   `Average` is not associative; emit `(sum, count)` pairs so the Combiner can safely sum both fields.
   </details>
