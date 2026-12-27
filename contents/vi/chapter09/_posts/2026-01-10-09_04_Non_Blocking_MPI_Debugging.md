---
layout: post
title: "MPI không chặn (Non-Blocking), chồng lấp tính toán và gỡ lỗi"
chapter: '09'
order: 4
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Che giấu độ trễ mạng bằng bộ ba MPI_Isend / MPI_Irecv / MPI_Waitall và quy trình chẩn đoán deadlock, lệch tag trong chương trình phân tán."
---

## Truyền thông Không chặn (`MPI_Isend` / `MPI_Irecv`): Ẩn độ trễ mạng

Trên cụm máy chủ lớn, nếu CPU cứ đứng chờ `MPI_Sendrecv` xong mới tính bước tiếp theo, hàng trăm nhân sẽ bị nhàn rỗi trong lúc gói tin đi qua mạng. Kỹ thuật **Communication–Computation Overlap** dùng cặp hàm không chặn **`MPI_Isend` / `MPI_Irecv`** trả về ngay lập tức một tay cầm `MPI_Request`:

1. Khởi phát `MPI_Irecv` và `MPI_Isend` cho các **ô viền Halo**.
2. Trong khi card mạng RDMA đang tự truyền dữ liệu ngầm, CPU lập tức **tính toàn bộ phần lõi bên trong (Interior cells)** không phụ thuộc vào viền!
3. Gọi **`MPI_Waitall`** để đảm bảo viền Halo đã về đủ, rồi mới tính phần viền (Boundary cells).

![Chồng lấp tính toán và truyền thông MPI không chặn]({{ site.baseurl }}/public/images/diagrams/svg/09_04_mpi_nonblocking_overlap.svg)

```cpp
MPI_Request reqs[4];
MPI_Irecv(left_halo,  h, MPI_DOUBLE, left,  0, comm, &reqs[0]);
MPI_Irecv(right_halo, h, MPI_DOUBLE, right, 1, comm, &reqs[1]);
MPI_Isend(my_left,    h, MPI_DOUBLE, left,  1, comm, &reqs[2]);
MPI_Isend(my_right,   h, MPI_DOUBLE, right, 0, comm, &reqs[3]);

compute_interior(grid);                    // Ẩn thời gian mạng sau tính toán lõi!
MPI_Waitall(4, reqs, MPI_STATUSES_IGNORE); // Chờ Halo về đủ trước khi tính viền!
compute_boundaries(grid, left_halo, right_halo);
```

> **Cạm bẫy chết người**: Tuyệt đối **không được sửa bộ đệm gửi (`my_left`)** hay **đọc bộ đệm nhận (`left_halo`)** trước khi `MPI_Wait` / `MPI_Waitall` hoàn tất!

## Bài tập

1. **Điều kiện để ẩn hoàn toàn thời gian mạng**: Nếu tính lõi mất $T_{\text{int}} = 8\text{ ms}$, tính viền mất $T_{\text{bnd}} = 1\text{ ms}$, và trao đổi Halo mất $T_{\text{comm}} = 6\text{ ms}$, so sánh tổng thời gian mỗi bước khi chạy chặn (blocking) vs không chặn (overlap).
   <details><summary>Lời giải gợi ý</summary>
   - Chặn (Blocking): $6 + 8 + 1 = \mathbf{15\text{ ms}}$.
   - Chồng lấn (Overlap): $\max(6, 8) + 1 = \mathbf{9\text{ ms}}$ — thời gian mạng 6 ms bị che giấu 100%!
   </details>
