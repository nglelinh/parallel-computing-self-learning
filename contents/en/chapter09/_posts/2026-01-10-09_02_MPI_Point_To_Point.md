---
layout: post
title: "MPI Point-to-Point Communication and Deadlock Avoidance"
chapter: '09'
order: 2
lang: en
categories: [chapter09]
lesson_type: required
excerpt: "Understanding MPI_Send/MPI_Recv, why Eager vs. Rendezvous protocols hide deadlocks on small inputs, and how MPI_Sendrecv guarantees safety."
---

## MPI Point-to-Point (`MPI_Send` / `MPI_Recv`) and Rendezvous Deadlock

Calling `MPI_Send` before `MPI_Recv` on both peers appears to work for small *eager* payloads but **deadlocks permanently** once payloads cross the *rendezvous* threshold (typically 4–64 KB). Prevent deadlocks via **even/odd ordering**, **`MPI_Sendrecv`**, or non-blocking **`MPI_Isend`/`MPI_Irecv`**.

![MPI Point-to-Point Deadlock vs Safe Exchange]({{ site.baseurl }}/public/images/diagrams/svg/09_02_mpi_point_to_point_deadlock.svg)

## Exercises

1. **Why did a mutual `MPI_Send` program pass at `N = 100` and hang at `N = 100,000`?**
   <details><summary>Suggested solution</summary>
   Small payloads fit in eager buffers; larger payloads switch to synchronous rendezvous handshakes, exposing the circular wait deadlock.
   </details>
