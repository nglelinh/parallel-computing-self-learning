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

## Bài toán: Dữ liệu thực tế phân bố lệch và phép so sánh $O(N \log N)$ quá chậm trên GPU

Nếu chia thùng (Bucket Sort) đều theo khoảng giá trị $[\min, \max]$ khi dữ liệu bị lệch (90% số nằm gần 0), một máy sẽ gánh 90% dữ liệu còn các máy khác ngồi chơi. Còn trên GPU, các thuật toán dựa trên so sánh gây warp divergence liên tục.

## Ý tưởng cốt lõi: Lấy mẫu chọn mốc chia (Sample Sort) & Phân phối theo bit (GPU Radix Sort)

1. **Parallel Sample Sort (Vua tốc độ trên cụm MPI)**:
   - Mỗi rank sắp xếp mảng cục bộ và lấy $P-1$ mẫu đại diện (regular sampling).
   - Gom tất cả mẫu, sắp xếp rồi chọn ra **$P-1$ mốc chia (splitters)** bảo đảm chia dữ liệu cực kỳ cân bằng dù phân bố đầu vào lệch cỡ nào!
   - Mọi rank chỉ cần **đúng 1 lần trao đổi `MPI_Alltoallv`** để đẩy các thùng về đúng chủ sở hữu rồi trộn cục bộ.
2. **GPU Radix Sort (Vua tốc độ trên GPU — nền tảng của `thrust::sort`)**:
   - Không so sánh hai số với nhau! Xử lý từng nhóm 4 bit (16 thùng) từ bit thấp lên bit cao (8 lượt cho số nguyên 32-bit).
   - Ở mỗi lượt: đếm tần suất **Histogram** $\to$ chạy **Exclusive Prefix Scan** lấy vị trí đích $\to$ **Scatter** song song không xung đột. Tổng công việc chỉ **$O(N)$** và gần như bằng 0 warp divergence!

![Sample Sort và GPU Radix Sort]({{ site.baseurl }}/public/images/diagrams/svg/12_03_sample_radix_sort.svg)

## Tự kiểm tra

1. Tại sao GPU Radix Sort có thể sắp xếp số dấu phẩy động IEEE 754 (`float`) bằng đúng thuật toán sắp xếp bit nguyên? (Gợi ý: lật bit dấu và đảo toàn bộ bit cho số âm).
2. Trong Sample Sort trên $P$ máy, tổng số bước giao tiếp tập thể nặng qua mạng là bao nhiêu?
