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

## The Problem: Why Does an MPI Program Succeed for $N = 100$ but Hang Forever at $N = 100000$?

When Rank 0 and Rank 1 both call blocking `MPI_Send` before `MPI_Recv`, small payloads often fit in internal MPI buffers (**Eager protocol**) and silently succeed. Once payloads exceed a few kilobytes, MPI switches to **Rendezvous protocol**, where `MPI_Send` blocks until the receiver posts `MPI_Recv`—creating an instant **deadlock**.

## Core Solution Idea: Break the Circular Wait with `MPI_Sendrecv` or Even/Odd Pairing

Either replace paired exchanges with **`MPI_Sendrecv`** (letting the MPI runtime schedule safe concurrent exchange) or stagger roles (even ranks send first; odd ranks receive first).

![MPI Point-to-Point Deadlock vs Safe Exchange]({{ site.baseurl }}/public/images/diagrams/svg/09_02_mpi_point_to_point_deadlock.svg)

## Minimal Safe Code

```c
#include <mpi.h>
#include <stdio.h>

int main(int argc, char** argv) {
    MPI_Init(&argc, &argv);
    int rank, size;
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &size);

    int send_val = rank * 10, recv_val = -1;
    int partner = (rank ^ 1);
    if (partner < size) {
        MPI_Sendrecv(&send_val, 1, MPI_INT, partner, 0,
                     &recv_val, 1, MPI_INT, partner, 0,
                     MPI_COMM_WORLD, MPI_STATUS_IGNORE);
        printf("Rank %d received %d from Rank %d\n", rank, recv_val, partner);
    }
    MPI_Finalize();
    return 0;
}
```

## Self-Check

1. Why do Eager buffers mask deadlocks during small unit tests?
2. Write the `MPI_Sendrecv` destination and source arguments for a 1D ring where rank $r$ sends right and receives from left.
