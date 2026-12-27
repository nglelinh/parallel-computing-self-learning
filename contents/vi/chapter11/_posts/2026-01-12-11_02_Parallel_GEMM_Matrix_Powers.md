---
layout: post
title: "Nhân ma trận phân tán (SUMMA / Cannon) và lũy thừa ma trận"
chapter: '11'
order: 2
lang: vi
categories: [chapter11]
lesson_type: required
excerpt: "Vì sao chia ma trận theo khối 2D (checkerboard) giảm lưu lượng mạng đi √P lần so với chia theo hàng 1D, và tính lũy thừa ma trận A^k trong O(log k) bước."
---

## Nhân Ma trận Phân tán 2D (Cannon & SUMMA) và Lũy thừa Ma trận

Khi nhân hai ma trận dày $N \times N$ trên cụm $P$ nút máy chủ, nếu chia theo dải 1D (mỗi nút giữ $N/P$ hàng), mỗi nút phải nhận toàn bộ ma trận $B$ kích thước $O(N^2)$ — gây nghẽn mạng nghiêm trọng! Chia ma trận theo **lưới 2D $\sqrt{P} \times \sqrt{P}$** (mỗi nút giữ khối con $\frac{N}{\sqrt{P}} \times \frac{N}{\sqrt{P}}$) giúp giảm lưu lượng truyền thông đi đúng **$\sqrt{P}$ lần**!

![Nhân ma trận phân tán 2D SUMMA]({{ site.baseurl }}/public/images/diagrams/svg/11_02_parallel_gemm_2d_summa.svg)

## Thuật toán SUMMA (Scalable Universal Matrix Multiplication Algorithm)

Khác với thuật toán Cannon đòi hỏi lưới vuông chặt chẽ và bước dịch chuyển khởi đầu phức tạp, **SUMMA** (chuẩn mực trong thư viện ScaLAPACK) hoạt động trên mọi lưới chữ nhật $P_r \times P_c$:
- Ở mỗi bước $k$, nút sở hữu cột khối $A_{*, k}$ phát quảng bá (`MPI_Bcast`) dọc theo **hàng tiến trình**; nút sở hữu hàng khối $B_{k, *}$ phát quảng bá dọc theo **cột tiến trình**.
- Mọi nút đồng thời gọi hàm `dgemm` cục bộ siêu tối ưu trên CPU/GPU để cộng dồn $C_{ij} \mathrel{+}= A_{ik} B_{kj}$.

**Lũy thừa ma trận ($A^m$)**: Dùng bình phương lặp (Binary Exponentiation) chỉ cần $\lceil \log_2 m \rceil$ lần gọi Parallel GEMM thay vì $m - 1$ lần.

## Bài tập

1. **Lợi ích của phân hoạch 2D**: Với $P = 64$ nút, phân hoạch 2D giảm lượng dữ liệu mỗi nút phải nhận từ mạng bao nhiêu lần so với phân hoạch 1D?
   <details><summary>Lời giải gợi ý</summary>
   Giảm $\sqrt{64} = \mathbf{8\text{ lần}}$ (từ $O(N^2)$ xuống $O(N^2 / \sqrt{P})$ mỗi nút)!
   </details>
