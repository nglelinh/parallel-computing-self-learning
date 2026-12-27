---
layout: post
title: "Ma trận thưa (CSR), SpMV song song và các thư viện HPC"
chapter: '11'
order: 4
lang: vi
categories: [chapter11]
lesson_type: required
excerpt: "Loại bỏ 99% phần tử 0 bằng định dạng nén CSR, hiểu hai nút thắt kinh điển của SpMV (memory-bound & lệch tải giữa các hàng) và chọn đúng thư viện chuẩn."
---

## Bài toán: Ma trận thực tế có 99.9% phần tử bằng 0 — lưu mảng đặc sẽ tràn RAM ngay lập tức

Ma trận kề của mạng xã hội 10 triệu đỉnh hay lưới mô phỏng 3D kích thước $10^7 \times 10^7$ nếu lưu đặc cần tới **$400\text{ TB}$ RAM**, dù mỗi hàng trung bình chỉ có 10–50 phần tử khác 0!

## Ý tưởng cốt lõi: Định dạng nén CSR (Compressed Sparse Row)

Thay vì lưu các số 0, **CSR** chỉ dùng 3 mảng 1D gọn nhẹ:
- `values[]`: giá trị các phần tử khác 0 theo từng hàng.
- `col_idx[]`: chỉ số cột tương ứng của từng phần tử khác 0.
- `row_ptr[]`: vị trí bắt đầu của mỗi hàng trong hai mảng trên (hàng $r$ trải từ `row_ptr[r]` đến `row_ptr[r+1] - 1`).

![Định dạng CSR và SpMV song song]({{ site.baseurl }}/public/images/diagrams/svg/11_04_sparse_csr_spmv.svg)

## Hai nút thắt thực tế của SpMV ($y = Ax$)

1. **Memory-Bound cực đoan**: Với mỗi phép nhân-cộng (2 FLOPs), ta phải đọc `values[k]`, `col_idx[k]` và truy cập gián tiếp `x[col_idx[k]]` ($\ge 12$ byte) $\to$ cường độ tính toán $< 0.17\text{ FLOP/B}$.
2. **Lệch tải (Load Imbalance)**: Trong đồ thị thực tế (power-law), có hàng chỉ có 3 phần tử nhưng có hàng "siêu nút" có 100,000 phần tử! Nếu giao 1 luồng/hàng, một luồng sẽ chạy mãi khiến cả GPU/CPU phải đợi. Giải pháp chuẩn là **merge-path SpMV** hoặc dùng trực tiếp các thư viện đã tối ưu sẵn: **cuSPARSE** (GPU), **Intel MKL**, **PETSc / Trilinos** (MPI).

## Tự kiểm tra

1. Ma trận $10^6 \times 10^6$ có trung bình 20 phần tử khác 0 mỗi hàng (kiểu `double` 8 byte, chỉ số `int` 4 byte). So sánh dung lượng RAM khi lưu đặc và khi lưu CSR.
2. Tại sao giao 1 **warp** (32 luồng) cho mỗi hàng dài trong CSR-Vector lại cải thiện mạnh coalescing so với giao 1 luồng/hàng?
