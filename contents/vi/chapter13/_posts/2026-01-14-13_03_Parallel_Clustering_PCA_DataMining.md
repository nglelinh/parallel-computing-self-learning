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

## Bài toán: Phân cụm hàng trăm triệu bản ghi dữ liệu chiều cao mà không tốn băng thông mạng

K-Means lặp hai bước: (1) gán mỗi điểm vào tâm gần nhất, (2) cập nhật $K$ tâm mới. Nếu $N = 10^8$ điểm, việc di chuyển dữ liệu điểm qua mạng giữa các vòng lặp là bất khả thi.

## Ý tưởng cốt lõi: Giữ dữ liệu cố định tại chỗ — chỉ `AllReduce` thống kê đủ (Sufficient Statistics)

Mỗi máy (hoặc GPU) giữ cố định mảnh dữ liệu $N/P$ điểm của mình:
- **Pha gán nhãn (100% song song)**: Tính khoảng cách tới $K$ tâm (thực chất có thể viết thành phép **GEMM** tận dụng Tensor Core!) rồi cộng dồn cục bộ tổng tọa độ `local_sum[K][D]` và số đếm `local_count[K]`.
- **Pha cập nhật**: Gọi **`AllReduce`** chỉ trên mảng nhỏ $K \times D$ để mọi máy cùng tính được $K$ tâm mới!

![K-Means AllReduce và PCA phân tán]({{ site.baseurl }}/public/images/diagrams/svg/13_03_parallel_kmeans_pca.svg)

Ý tưởng tương tự áp dụng cho **PCA song song** (dữ liệu $X$ kích thước $N \times D$ với $N \gg D$): mỗi máy tính ma trận Gram cục bộ $X_i^T X_i$ kích thước chỉ $D \times D$, cộng gộp bằng 1 lần `AllReduce`, rồi giải trị riêng trên ma trận $D \times D$ nhỏ gọn.

## Tự kiểm tra

1. Với $N = 10^8$ điểm, $D = 128$ chiều, $K = 100$ cụm (`float`), lượng dữ liệu truyền trong mỗi vòng `AllReduce` của K-Means là bao nhiêu KB so với tổng dung lượng tập dữ liệu $X$?
2. Tại sao phương pháp tính ma trận Gram $X^T X$ lại rất hiệu quả khi $N = 10^7, D = 50$, nhưng không dùng được nếu $D = 10^6$?
