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

## Truyền thông Tập thể (MPI Collectives): Sức mạnh $O(\log P)$

Thay vì để Rank 0 viết vòng `for` gửi tuần tự cho $P - 1$ tiến trình (tốn $O(P)$ bước!), các phép **MPI Collectives** sử dụng thuật toán cây nhị thức (Binomial Tree), đệ quy nhân đôi (Recursive Doubling) hoặc vòng (Ring) để rút xuống $O(\log P)$ bước hoặc tối ưu băng thông tuyệt đối:

![Các phép truyền thông tập thể MPI]({{ site.baseurl }}/public/images/diagrams/svg/09_03_mpi_collectives.svg)

{% include reel.html src="mpi-collectives.mp4" caption="Video minh họa: MPI_Bcast theo cây nhị phân O(log P)" %}

| Hàm Collective | Tác dụng chính | Chi phí điển hình |
|---|---|---|
| **`MPI_Bcast`** | 1 nút gốc phát cùng dữ liệu cho tất cả $P$ nút | $O(\log P)$ (gói nhỏ) / Ring $2\frac{P-1}{P}\frac{n}{\beta}$ (gói lớn) |
| **`MPI_Scatter` / `MPI_Gather`** | Chia đều từng mảnh từ gốc / gom từng mảnh về gốc | $O(\log P\,\alpha + \frac{P-1}{P}\frac{n}{\beta})$ |
| **`MPI_Reduce` / `MPI_Allreduce`** | Cộng/Max/Min dữ liệu từ mọi nút (trả về gốc hoặc trả về **mọi nút**) | Nền tảng của đồng bộ gradient AI! |
| **`MPI_Alltoall`** | Mọi nút gửi mảnh riêng tới mọi nút khác (dùng trong 3D FFT, MoE AI) | Rất nặng mạng ($O(P)$ băng thông chéo) |

```cpp
// Tính tổng toàn cục và phân phát kết quả cho mọi Rank trong 1 dòng lệnh
double local_sum = compute_local(...), global_sum = 0.0;
MPI_Allreduce(&local_sum, &global_sum, 1, MPI_DOUBLE, MPI_SUM, MPI_COMM_WORLD);
```

> **Quy tắc bắt buộc**: Mọi tiến trình trong `comm` **đều phải gọi** phép Collective cùng thứ tự — nếu đặt `MPI_Allreduce` trong nhánh `if (rank != 0)` chương trình sẽ Deadlock ngay lập tức!

## Bài tập

1. **So sánh số bước của `MPI_Bcast` cây nhị phân trên $P = 1024$ nút**: Cây nhị phân giảm số bước gửi bao nhiêu lần so với vòng `for` tuần tự từ Rank 0?
   <details><summary>Lời giải gợi ý</summary>
   Vòng `for` tuần tự tốn $1023$ bước; cây nhị phân chỉ tốn $\log_2(1024) = \mathbf{10\text{ bước}}$ (nhanh hơn >100× về độ trễ khởi tạo!).
   </details>
