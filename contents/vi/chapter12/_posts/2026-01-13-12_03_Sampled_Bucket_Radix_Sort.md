---
layout: post
title: "Sample Sort (Cụm phân tán) và Radix Sort (GPU)"
chapter: '12'
order: 3
lang: vi
categories: [chapter12]
lesson_type: required
excerpt: "Hai thuật toán sắp xếp nhanh nhất thực tế hiện nay: chọn chốt mẫu cân bằng tải cho MPI (Sample Sort) và sắp xếp không so sánh O(N) dựa trên Prefix Scan cho GPU (Radix Sort)."
---

## Sample Sort (Cụm MPI) và GPU Radix Sort: Quán quân tốc độ thực tế

Trên hệ thống thực tế, **Sample Sort** là chuẩn mực cho cụm phân tán MPI còn **Radix Sort** là thuật toán sắp xếp nhanh nhất trên GPU (thư viện NVIDIA CUB / Thrust đạt hàng chục tỷ khóa `uint32`/giây!).

![Sample Sort và GPU Radix Sort]({{ site.baseurl }}/public/images/diagrams/svg/12_03_sample_radix_sort.svg)

## Sample Sort trên Cụm $P$ nút (Tối ưu cân bằng tải)

1. Mỗi nút tự sắp xếp cục bộ mảng $N/P$ phần tử của mình.
2. Mỗi nút chọn $P - 1$ mẫu đại diện cách đều nhau và gửi về Rank 0 (`MPI_Gather`).
3. Rank 0 sắp xếp tập mẫu nhỏ, chọn đúng $P - 1$ **mốc chia (splitters)** rồi `MPI_Bcast` cho toàn cụm.
4. Mọi nút chia dữ liệu vào $P$ xô theo mốc chia và trao đổi trong **đúng 1 lượt `MPI_Alltoallv`**, sau đó trộn cục bộ!

## GPU LSD Radix Sort (Dựa trên Histogram + Prefix Scan)

Với khóa nguyên 32-bit, ta xử lý mỗi lượt $b = 4$ bit (16 xô, tổng cộng chỉ $32 / 4 = 8$ lượt — **không phụ thuộc vào $N$**, độ phức tạp tuyến tính $O(N)$!):
- Đếm tần suất 16 xô trong Shared Memory (**Privatized Histogram**).
- Dùng **Exclusive Prefix Scan** tính vị trí đích chính xác của từng phần tử.
- Ghi tán xạ (Scatter) sang mảng đầu ra rồi lặp cho 4 bit tiếp theo.

## Bài tập

1. **Tại sao GPU Radix Sort vượt xa Quicksort cho mảng $10^8$ số nguyên 32-bit?**
   <details><summary>Lời giải gợi ý</summary>
   Quicksort tốn $O(N \log N)$ phép so sánh nhiều nhánh rẽ gây Warp Divergence; Radix Sort chạy tuyến tính $O(N)$ trong đúng 4–8 lượt (với 4–8 bit/lượt), hoàn toàn không có nhánh rẽ phụ thuộc dữ liệu và tận dụng tối đa băng thông HBM!
   </details>
