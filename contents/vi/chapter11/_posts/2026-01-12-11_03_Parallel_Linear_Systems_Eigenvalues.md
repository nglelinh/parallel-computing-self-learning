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

## Giải Hệ Phương trình Tuyến tính Song song: Jacobi vs Red–Black Gauss–Seidel

Giải hệ phương trình lớn $Ax = b$ xuất phát từ rời rạc hóa phương trình đạo hàm riêng (PDE: truyền nhiệt, điện từ, chất lưu) thường dùng các phương pháp lặp:

- **Phương pháp Jacobi**: Mọi ẩn $x_i^{(k+1)}$ chỉ phụ thuộc vào bước cũ $x^{(k)}$ → **song song hóa 100% dễ dàng**, nhưng hội tụ chậm (cần gấp đôi số vòng lặp so với Gauss–Seidel).
- **Gauss–Seidel tuần tự**: Dùng ngay giá trị mới nhất $x_j^{(k+1)}$ nên hội tụ nhanh gấp đôi, nhưng tạo **phụ thuộc tuần tự dây chuyền**!
- **Red–Black (Tô màu bàn cờ) Gauss–Seidel**: Tô các ô lưới 2D xen kẽ Đỏ/Đen như bàn cờ vua. Vì mọi lân cận 4 hướng của ô **Đỏ** đều là ô **Đen**, ta cập nhật **song song toàn bộ ô Đỏ trước**, đồng bộ, rồi cập nhật **song song toàn bộ ô Đen** — đạt cả tốc độ hội tụ nhanh của Gauss–Seidel lẫn tính song song 100%!

![Jacobi và Red-Black Gauss-Seidel song song]({{ site.baseurl }}/public/images/diagrams/svg/11_03_jacobi_redblack_eigen.svg)

Với hệ đối xứng xác định dương (SPD), **Conjugate Gradient (CG)** song song hội tụ cực nhanh và mỗi vòng lặp chỉ gồm 1 phép **SpMV** (`Ap`), 2 phép **Dot Product** (`MPI_Allreduce`), và 3 phép **AXPY** song song hoàn toàn. Với bài toán trị riêng lớn, các phương pháp chiếu Krylov (**Lanczos / Arnoldi**) sử dụng chính chuỗi phép SpMV song song đó.

## Bài tập

1. **Vì sao Red–Black phá vỡ phụ thuộc dữ liệu trên lưới 5-điểm (5-point stencil)?**
   <details><summary>Lời giải gợi ý</summary>
   Trong stencil 5 điểm $(i\pm 1, j)$ và $(i, j\pm 1)$, tổng chỉ số $(i + j)$ của 4 lân cận luôn ngược tính chẵn lẻ với $(i, j)$. Do đó mọi ô Đỏ chỉ đọc ô Đen (không bao giờ đọc lẫn nhau) và có thể cập nhật đồng thời an toàn!
   </details>
