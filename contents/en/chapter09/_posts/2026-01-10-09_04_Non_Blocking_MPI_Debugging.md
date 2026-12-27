---
layout: post
title: "Non-Blocking MPI, Communication Overlap, and Debugging"
chapter: '09'
order: 4
lang: en
categories: [chapter09]
lesson_type: required
excerpt: "Hiding network latency by overlapping interior computation with MPI_Isend/MPI_Irecv/MPI_Waitall, plus systematic MPI debugging practices."
---

## Non-Blocking MPI (`MPI_Isend`/`MPI_Irecv`): Overlapping Network & Compute

Post `MPI_Irecv` and `MPI_Isend` for halo cells, immediately compute independent **interior cells** while RDMA transfers run in hardware, then call `MPI_Waitall` before updating boundary cells. Never modify a send buffer or read a receive buffer before `MPI_Waitall` returns.

![Non-Blocking MPI Overlap]({{ site.baseurl }}/public/images/diagrams/svg/09_04_mpi_nonblocking_overlap.svg)

## Exercises

1. **Overlap math**: Given $T_{\text{int}} = 8\text{ ms}$, $T_{\text{bnd}} = 1\text{ ms}$, and $T_{\text{comm}} = 6\text{ ms}$, compare blocking vs. overlapped step times.
   <details><summary>Suggested solution</summary>
   Blocking: $15\text{ ms}$; Overlapped: $\max(6, 8) + 1 = 9\text{ ms}$ (100% of network latency hidden).
   </details>
