---
layout: post
title: "Phân cụm K-Means, PCA và khai phá dữ liệu song song"
chapter: '13'
order: 3
lang: vi
categories: [chapter13]
lesson_type: required
excerpt: "Song song hóa K-Means bằng mô hình Map–Assign + AllReduce tâm cụm cực nhẹ, và tính PCA phân tán qua ma trận Gram X^T X."
---

## Phân cụm K-Means Song song và PCA Phân tán cho Dữ liệu Lớn

**K-Means** trên hàng trăm triệu vector đặc trưng là mẫu hình kinh điển của **Data Parallelism + AllReduce**:
1. **Bước gán cụm (Assignment — 100% song song)**: Chia đều $N$ điểm dữ liệu cho $P$ nút/luồng; mỗi nút tính khoảng cách từ điểm cục bộ tới $K$ tâm cụm hiện tại (có thể viết gọn thành 1 phép **GEMM** để tận dụng Tensor Cores!).
2. **Bước cập nhật tâm (Update — Privatize + AllReduce)**: Mỗi nút tích lũy cục bộ tổng tọa độ `local_sum[K][D]` và số điểm `local_cnt[K]`, rồi thực hiện **đúng 1 lần `MPI_Allreduce`** (kích thước cực nhỏ $O(KD)$) để đồng bộ $K$ tâm cụm mới.

![K-Means AllReduce và PCA phân tán]({{ site.baseurl }}/public/images/diagrams/svg/13_03_parallel_kmeans_pca.svg)

Với **PCA phân tán** trên ma trận $X \in \mathbb{R}^{N \times D}$ ($N \gg D$, chia theo hàng trên $P$ nút): mỗi nút tự tính ma trận hiệp phương sai cục bộ $C_p = X_p^T X_p \in \mathbb{R}^{D \times D}$ bằng `dgemm`, sau đó `MPI_Allreduce` cộng dồn ma trận nhỏ $D \times D$ và tìm trị riêng trên ma trận gọn đó — độ mở rộng gần như tuyến tính tuyệt đối!

## Bài tập

1. **Tại sao không gửi toàn bộ dữ liệu $X$ về 1 nút để chạy PCA?**: Với $N = 10^8$ mẫu, $D = 128$ chiều (`double`), so sánh dung lượng phải truyền mạng khi gửi thô $X$ so với gửi ma trận hiệp phương sai cục bộ $X_p^T X_p$.
   <details><summary>Lời giải gợi ý</summary>
   Gửi thô $X$: $10^8 \times 128 \times 8\text{ B} = \mathbf{102.4\text{ GB}}$. Gửi $X_p^T X_p$: chỉ $128 \times 128 \times 8\text{ B} = \mathbf{128\text{ KB}}$ — nhỏ hơn gần **1 triệu lần**!
   </details>
