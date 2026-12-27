---
layout: post
title: "Giải hệ phương trình tuyến tính và trị riêng song song"
chapter: '11'
order: 3
lang: vi
categories: [chapter11]
lesson_type: required
excerpt: "Phá bỏ sự phụ thuộc tuần tự trong phương pháp Gauss–Seidel bằng tô màu Đỏ–Đen (Red–Black), so sánh với Jacobi và tìm trị riêng bằng Power Iteration."
---

## Bài toán: Thuật toán hội tụ nhanh (Gauss–Seidel) lại bị phụ thuộc dữ liệu tuần tự

Khi giải hệ tuyến tính lớn $Ax = b$ (từ lưới phần tử hữu hạn hay phương trình Laplace):
- **Jacobi**: $x_i^{(k+1)}$ chỉ dùng giá trị cũ $x^{(k)}$ $\to$ **song song 100%**, nhưng hội tụ chậm.
- **Gauss–Seidel**: dùng ngay giá trị mới $x_{j}^{(k+1)}$ vừa tính ở bước trước $\to$ hội tụ nhanh gấp đôi, nhưng vì điểm sau phụ thuộc điểm trước nên **không thể chạy song song trực tiếp**!

## Ý tưởng cốt lõi: Tô màu bàn cờ Đỏ–Đen (Red–Black Ordering) & Power Iteration

Trên lưới 2D stencil 5 điểm, mọi ô **Đỏ** chỉ có láng giềng là ô **Đen**, và ngược lại! Nhờ tách lưới thành hai tập độc lập:
1. Cập nhật song song toàn bộ các ô **Đỏ** cùng lúc.
2. Dùng giá trị Đỏ vừa cập nhật để cập nhật song song toàn bộ các ô **Đen**.

Ta đạt được **cả hai điều tốt nhất**: tốc độ hội tụ nhanh của Gauss–Seidel và mức độ song song 100% của Jacobi!

![Jacobi và Red-Black Gauss-Seidel song song]({{ site.baseurl }}/public/images/diagrams/svg/11_03_jacobi_redblack_eigen.svg)

Tương tự, với bài toán tìm trị riêng trội (như thuật toán **PageRank**), phương pháp **Power Iteration** lặp $v^{(k+1)} = A v^{(k)} / \|A v^{(k)}\|$ quy hoàn toàn về hai nguyên thủy song song quen thuộc: **nhân ma trận–vector** và **AllReduce tính chuẩn**!

## Tự kiểm tra

1. Tại sao tô màu Đỏ–Đen hoạt động hoàn hảo cho stencil 5 điểm (trên, dưới, trái, phải), nhưng cần tới 4 màu nếu stencil 9 điểm (gồm cả 4 ô chéo)?
2. Trong mỗi vòng Power Iteration trên cụm MPI, bước nào đòi hỏi giao tiếp `MPI_Allreduce`?
