---
layout: post
title: "SMP, NUMA, mạng liên kết"
chapter: '03'
order: 2
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Tại sao trên máy chủ 2 socket, khởi tạo mảng trên 1 luồng lại làm nửa còn lại chạy chậm hẳn."
---

## Từ SMP đến NUMA: Khi không phải mọi byte RAM đều cách đều nhau

Trên máy tính cá nhân 1 Socket CPU (**SMP — Symmetric Multiprocessing**), mọi nhân đều truy cập RAM qua cùng một bộ điều khiển bộ nhớ với độ trễ như nhau. Nhưng trên máy chủ đa Socket (2–8 CPU Intel Xeon / AMD EPYC với 128–384 nhân), không thể dồn tất cả qua một bus chung. Kiến trúc **NUMA (Non-Uniform Memory Access)** gắn các thanh RAM trực tiếp vào từng Socket và nối các Socket bằng liên kết tốc độ cao (Intel UPI / AMD Infinity Fabric).

![So sánh SMP (truy cập đồng đều) và NUMA (RAM gắn theo từng Socket)]({{ site.baseurl }}/public/images/diagrams/svg/03_02_smp_vs_numa.svg)

| Loại truy cập trên máy chủ 2-Socket | Độ trễ điển hình | Băng thông khả dụng |
|---|---|---|
| **Local RAM** (nhân trên Socket 0 đọc RAM Socket 0) | ~70–90 ns | 100% (tối đa mỗi kênh DDR5) |
| **Remote RAM** (nhân Socket 0 nhảy qua UPI sang RAM Socket 1) | **~130–180 ns** (chậm 1.5–2.2×) | Bị thắt bởi liên kết liên-Socket |

## Chính sách First-Touch của Linux và cái bẫy khởi tạo tuần tự

Hệ điều hành Linux mặc định dùng chính sách **First-Touch Allocation**: khi bạn gọi `malloc` hoặc `new`, hệ điều hành chưa cấp phát trang RAM vật lý ngay — trang vật lý chỉ được gán vào **Socket của luồng đầu tiên ghi vào trang đó**!

**Cái bẫy kinh điển**: Nếu luồng chính (trên Socket 0) chạy vòng lặp tuần tự khởi tạo `A[i] = 0.0` cho toàn bộ mảng 100 GB, thì **100% mảng nằm trên RAM Socket 0**. Sau đó khi bật OpenMP trên cả 2 Socket, toàn bộ các nhân trên Socket 1 phải đọc xuyên UPI (Remote Access) — làm mất 40–50% hiệu năng!

```cpp
// ĐÚNG (NUMA First-Touch): Khởi tạo song song bằng CÙNG mẫu lập lịch sẽ dùng khi tính!
#pragma omp parallel for schedule(static)
for (size_t i = 0; i < N; ++i) {
    A[i] = 0.0; // Luồng ở Socket nào tự chạm và sở hữu trang RAM cục bộ của Socket đó!
}
```

## Bài tập

1. **Chẩn đoán cấu trúc NUMA trên Linux**: Lệnh nào cho biết máy chủ có bao nhiêu NUMA node và bảng khoảng cách (distance matrix) giữa chúng?
   <details><summary>Lời giải gợi ý</summary>
   Chạy `numactl --hardware` (hoặc `lscpu | grep NUMA`). Giá trị khoảng cách `10` là Local, `20`–`21` là Remote 1 hop.
   </details>

2. **Áp dụng First-Touch**: Một ứng dụng OpenMP dùng `schedule(static)` trên máy chủ 2-Socket 64 nhân chạy nhanh hơn chỉ 1.2× khi tăng từ 32 lên 64 luồng. Hãy giải thích nguyên nhân có khả năng cao nhất và cách sửa trong 1 dòng lệnh.
   <details><summary>Lời giải gợi ý</summary>
   Mảng dữ liệu đã bị luồng chính khởi tạo tuần tự trên Socket 0. Sửa bằng cách thêm `#pragma omp parallel for schedule(static)` cho vòng lặp khởi tạo (và/hoặc chạy với `numactl --interleave=all` nếu mẫu truy cập ngẫu nhiên).
   </details>
