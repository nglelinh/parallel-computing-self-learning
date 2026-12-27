---
layout: post
title: "Truyền thông điểm–điểm trong MPI và tránh Deadlock"
chapter: '09'
order: 2
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Cơ chế MPI_Send / MPI_Recv, sự khác biệt giữa giao thức Eager và Rendezvous giải thích vì sao mã chạy đúng với mảng nhỏ nhưng treo cứng với mảng lớn."
---

## Truyền thông Điểm–Điểm (`MPI_Send` / `MPI_Recv`) và Bẫy Deadlock

Hai hàm nền tảng của MPI là `MPI_Send(buf, count, dtype, dest, tag, comm)` và `MPI_Recv(buf, count, dtype, src, tag, comm, &status)`. Một cái bẫy cực kỳ phổ biến với người mới là **Circular Deadlock khi hai tiến trình cùng gọi `MPI_Send` trước `MPI_Recv` với dữ liệu lớn**:

- Với gói tin nhỏ (< ngưỡng *Eager*, thường 4–64 KB), MPI chép vào bộ đệm nội bộ và trả về ngay.
- Với gói tin lớn (chế độ *Rendezvous*), `MPI_Send` **chặn (block)** chờ bên nhận gọi `MPI_Recv`. Nếu Rank 0 và Rank 1 cùng gọi `MPI_Send` cho nhau trước, cả hai sẽ **treo vĩnh viễn**!

![Deadlock điểm-điểm trong MPI và cách khắc phục]({{ site.baseurl }}/public/images/diagrams/svg/09_02_mpi_point_to_point_deadlock.svg)

## Ba cách trao đổi biên (Halo Exchange) không bao giờ Deadlock

1. **Sắp thứ tự chẵn/lẻ (Odd-Even Pairing)**: Rank chẵn gọi `Send` rồi `Recv`; Rank lẻ gọi `Recv` rồi `Send`.
2. **Dùng `MPI_Sendrecv` (Gọn và chuẩn nhất)**: Thực hiện gửi và nhận nguyên tử trong 1 lời gọi, MPI tự quản lý bộ đệm an toàn tuyệt đối:
```cpp
// Trao đổi viền Halo an toàn tuyệt đối với hàng xóm trái/phải
MPI_Sendrecv(send_right, halo_n, MPI_DOUBLE, right_rank, 0,
             recv_left,  halo_n, MPI_DOUBLE, left_rank,  0,
             MPI_COMM_WORLD, MPI_STATUS_IGNORE);
```
3. **Dùng cặp không chặn `MPI_Isend` / `MPI_Irecv` + `MPI_Waitall`** (Bài `09_04`).

## Bài tập

1. **Tại sao chương trình chạy tốt với `N = 100` nhưng treo cứng khi tăng lên `N = 100,000`?**
   <details><summary>Lời giải gợi ý</summary>
   Ở `N = 100` (800 B), MPI dùng giao thức *Eager* đệm gói tin nên `MPI_Send` không bị chặn; lên `N = 100,000` (800 KB), MPI chuyển sang *Rendezvous* đồng bộ, làm lộ ngay lỗi Deadlock do hai bên cùng gọi `MPI_Send` trước!
   </details>
