---
layout: post
title: "Truyền thông tập thể trong MPI: Bcast, Scatter, Gather và Allreduce"
chapter: '09'
order: 3
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Thay vòng lặp gửi tuần tự O(P) chậm chạp bằng các phép tập thể tối ưu theo cây nhị phân O(log P) và vòng băng thông tối ưu."
---

## Rank 0 gửi dữ liệu cho 1024 máy bằng vòng lặp `for` tạo ra cổ chai $O(P)$

Nếu Rank 0 dùng vòng lặp `for (int i = 1; i < P; ++i) MPI_Send(...)` để phát cấu hình cho $P = 1024$ máy, Rank 0 phải gửi tuần tự 1023 lần ($T = (P-1)(\alpha + n\beta)$) trong khi 1023 máy còn lại ngồi chờ rảnh rỗi.

## Giao tiếp tập thể (Collectives) theo cây nhị phân $O(\log P)$

Mọi phép tập thể trong MPI (**`MPI_Bcast`**, **`MPI_Scatter`**, **`MPI_Gather`**, **`MPI_Reduce`**, **`MPI_Allreduce`**) đều yêu cầu *mọi rank trong communicator cùng gọi*. Bên trong thư viện, thuật toán tự động chuyển sang **cây nhị phân (binomial tree)** cho thông điệp nhỏ (1024 máy chỉ mất $\log_2 1024 = 10$ bước thay vì 1023 bước!) và **thuật toán vòng / Rabenseifner** cho thông điệp lớn để tối ưu băng thông mạng.

![Các phép truyền thông tập thể MPI]({{ site.baseurl }}/public/images/diagrams/svg/09_03_mpi_collectives.svg)

## Mã nguồn tối giản: Tính $\pi$ song song trên cụm bằng `MPI_Reduce`

```c
double local_sum = 0.0, global_sum = 0.0;
long long N = 100000000;
double h = 1.0 / N;
for (long long i = rank; i < N; i += size) {
    double x = (i + 0.5) * h;
    local_sum += 4.0 / (1.0 + x * x);
}
local_sum *= h;
MPI_Reduce(&local_sum, &global_sum, 1, MPI_DOUBLE, MPI_SUM, 0, MPI_COMM_WORLD);
```


{% include reel.html src="mpi-collectives.mp4" caption="Video minh họa: MPI_Bcast theo cây nhị phân O(log P)" %}

## Tự kiểm tra

1. So sánh số bước truyền tin khi quảng bá (broadcast) tới $P = 4096$ tiến trình bằng vòng lặp `MPI_Send` so với cây nhị phân của `MPI_Bcast`.
2. Khi nào ta cần `MPI_Allreduce` thay cho `MPI_Reduce`? Cho một ví dụ trong thuật toán lặp (như Gradient Descent hoặc Jacobi).
