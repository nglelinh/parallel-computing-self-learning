---
layout: post
title: "Mô hình truyền thông điệp, mạng kết nối và cụm máy tính"
chapter: '09'
order: 1
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Vì sao bộ nhớ dùng chung không thể mở rộng lên hàng nghìn máy và mô hình Alpha–Beta đo chi phí truyền thông điệp qua mạng."
---

## Cụm máy chủ Bộ nhớ Phân tán (Distributed Memory) và Mô hình MPI

Khi dữ liệu vượt quá dung lượng RAM của một máy chủ đơn lẻ (ví dụ mô phỏng khí quyển hàng chục Terabyte hay huấn luyện LLM trên hàng nghìn GPU), ta phải kết nối nhiều nút tính toán (Compute Nodes) qua mạng liên kết tốc độ cao (**InfiniBand HDR/NDR 200–400 Gbps** với **RDMA** độ trễ chỉ ~1–2 µs, hoặc Ethernet 100G). Mỗi nút sở hữu không gian bộ nhớ riêng; muốn trao đổi dữ liệu, các tiến trình bắt buộc phải **gửi và nhận thông điệp tường minh** qua chuẩn **MPI (Message Passing Interface)**.

![Cụm bộ nhớ phân tán và truyền thông điệp MPI]({{ site.baseurl }}/public/images/diagrams/svg/09_01_distributed_cluster_mpi.svg)

## Mô hình Hockney ($\alpha - \beta$) cho chi phí truyền thông

Thời gian truyền một thông điệp kích thước $n$ byte giữa hai nút mạng được xấp xỉ chính xác bởi mô hình tuyến tính Hockney:

$$T_{\text{comm}}(n) = \alpha + \frac{n}{\beta}$$

- $\alpha$ (**Latency / Startup time**): Chi phí khởi tạo cố định (~1–2 µs trên InfiniBand, ~20–50 µs trên TCP/Ethernet).
- $\beta$ (**Bandwidth**): Băng thông mạng (ví dụ 25–50 GB/s trên InfiniBand NDR).

**Hệ quả vàng**: Gửi 1,000 gói nhỏ 8 byte tốn $1000\alpha$ (~2 ms!), chậm gấp **hàng trăm lần** so với gom lại thành **1 gói duy nhất 8,000 byte** ($\alpha + 8000/\beta \approx 2.2\text{ µs}$)!

## Khung chương trình MPI SPMD tối thiểu

```cpp
#include <mpi.h>
#include <cstdio>

int main(int argc, char** argv) {
    MPI_Init(&argc, &argv);
    int rank = 0, size = 1;
    MPI_Comm_rank(MPI_COMM_WORLD, &rank); // Định danh duy nhất 0 .. size-1
    MPI_Comm_size(MPI_COMM_WORLD, &size); // Tổng số tiến trình
    printf("Hello from MPI rank %d / %d\n", rank, size);
    MPI_Finalize();
    return 0;
}
// Biên dịch & chạy: mpicxx -O3 hello.cpp -o hello && mpirun -np 4 ./hello
```

## Bài tập

1. **Tác động của gom thông điệp (Message Coalescing)**: Mạng có $\alpha = 2\text{ µs}$ và $\beta = 20\text{ GB/s}$. So sánh thời gian gửi $10^5$ số `double` (800 KB) theo hai cách: (a) gửi lẻ từng số; (b) gom thành 1 mảng duy nhất.
   <details><summary>Lời giải gợi ý</summary>
   (a) Gửi lẻ: $10^5 \times 2\text{ µs} = \mathbf{200\text{ ms}}$! (b) Gom 1 gói: $2\text{ µs} + \frac{8\times 10^5}{2\times 10^{10}}\text{ s} = 2 + 40 = \mathbf{42\text{ µs}}$ — nhanh gấp **4,760×**!
   </details>
