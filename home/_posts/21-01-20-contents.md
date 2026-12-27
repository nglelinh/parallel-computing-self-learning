---
layout: post
title: contents
chapter: home
order: 2
---

## Tổng quan 15 chương theo năm phần

Mỗi chương gồm các bài chính và ba bài cuối chương: **Thư viện Minh hoạ**, **Lịch sử** và **Ứng dụng hiện đại**.

## Phần I — Nền tảng · Chương 00–02

### [Chương 00: Chuẩn bị]({{ site.baseurl }}/contents/vi/chapter00/) (6 bài)
Lập trình song song, ôn C/C++ và bố trí bộ nhớ, môi trường gcc, OpenMP, CUDA và MPI.

### [Chương 01: Kiến trúc song song]({{ site.baseurl }}/contents/vi/chapter01/) (7 bài)
Vì sao dùng hệ song song; bộ nhớ chia sẻ, truyền thông điệp, SIMD; phân cấp bộ nhớ; mô hình lập trình.

### [Chương 02: Hiệu năng]({{ site.baseurl }}/contents/vi/chapter02/) (7 bài)
Speedup, hiệu suất, định luật Amdahl và Gustafson, độ trễ, băng thông, mô hình Roofline và cân bằng tải.

## Phần II — Bộ nhớ chia sẻ · Chương 03–05

### [Chương 03: Bộ nhớ chia sẻ]({{ site.baseurl }}/contents/vi/chapter03/) (7 bài)
Mô-đun bộ nhớ, xung đột bank, SMP, NUMA, cache coherence, false sharing, phần cứng đồng bộ và barrier.

### [Chương 04: Luồng]({{ site.baseurl }}/contents/vi/chapter04/) (7 bài)
Pthreads và C++ threads, mutex, đoạn tới hạn, biến điều kiện, atomic, lock-free, race condition và deadlock.

### [Chương 05: OpenMP và SIMD]({{ site.baseurl }}/contents/vi/chapter05/) (7 bài)
Vùng parallel, phạm vi biến, vòng for, schedule, reduction, task, khóa, hiệu năng OpenMP và vector hóa SIMD.

## Phần III — GPU · Chương 06–08

### [Chương 06: CUDA cơ bản]({{ site.baseurl }}/contents/vi/chapter06/) (7 bài)
SIMT, warp, lưới, khối, luồng, kernel đầu tiên, phân cấp bộ nhớ GPU, coalescing, shared memory và đồng bộ.

### [Chương 07: Nguyên thủy song song trên GPU]({{ site.baseurl }}/contents/vi/chapter07/) (7 bài)
Reduction, prefix sum, histogram và stencil trên GPU.

### [Chương 08: Thrust và kernel hiện đại]({{ site.baseurl }}/contents/vi/chapter08/) (7 bài)
Thrust, scatter/gather, iterator, scan, nhân ma trận theo ô, Tensor Cores và Triton.

## Phần IV — Bộ nhớ phân tán · Chương 09–10

### [Chương 09: Truyền thông điệp và MPI]({{ site.baseurl }}/contents/vi/chapter09/) (7 bài)
Hệ truyền thông điệp, cụm máy, truyền điểm-điểm, truyền tập thể, truyền không chặn và gỡ lỗi MPI.

### [Chương 10: MapReduce và song song cho học máy]({{ site.baseurl }}/contents/vi/chapter10/) (6 bài)
MapReduce, Hadoop, Spark, Ray, Ring-AllReduce, NCCL và các cách chia song song khi huấn luyện mô hình.

## Phần V — Thuật toán và ứng dụng · Chương 11–14

### [Chương 11: Prefix song song và phép toán ma trận]({{ site.baseurl }}/contents/vi/chapter11/) (7 bài)
Prefix song song, nhân ma trận, lũy thừa ma trận, giải hệ tuyến tính, trị riêng, ma trận thưa và SpMV.

### [Chương 12: Sắp xếp song song]({{ site.baseurl }}/contents/vi/chapter12/) (6 bài)
Quicksort, mergesort, odd-even transposition, shearsort, bucket sort, radix sort và enumeration sort.

### [Chương 13: Ứng dụng]({{ site.baseurl }}/contents/vi/chapter13/) (7 bài)
DFT và FFT song song, xử lý ảnh, ước lượng mật độ, phân cụm, PCA, itemset và mô phỏng Monte Carlo.

### [Chương 14: Thực hành, đồ án và đề thi]({{ site.baseurl }}/contents/vi/chapter14/) (7 bài)
Lab OpenMP, lab CUDA, lab MPI, đồ án và đề thi các trường.
