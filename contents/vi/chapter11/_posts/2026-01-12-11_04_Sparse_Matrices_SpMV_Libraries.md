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

## Ma trận Thưa (Sparse Matrices), Định dạng CSR và SpMV Song song

Trong đồ thị mạng xã hội, lưới phần tử hữu hạn (FEM) hay mô hình khuyến nghị, ma trận kích thước $10^6 \times 10^6$ thường có hơn **99.99% phần tử bằng 0**. Lưu trữ dày tốn 8 TB RAM (bất khả thi!), nên ta chỉ lưu các phần tử khác 0 (`nnz`) bằng định dạng chuẩn **CSR (Compressed Sparse Row)** gồm 3 mảng:
- `values[nnz]`: giá trị khác 0.
- `col_idx[nnz]`: chỉ số cột tương ứng.
- `row_ptr[M + 1]`: vị trí bắt đầu của từng hàng $i$ (hàng $i$ nằm từ `row_ptr[i]` đến `row_ptr[i+1] - 1`).

![Định dạng CSR và SpMV song song]({{ site.baseurl }}/public/images/diagrams/svg/11_04_sparse_csr_spmv.svg)

```cpp
// Nhân ma trận thưa với vector (SpMV: y = A * x) bằng OpenMP
#pragma omp parallel for schedule(dynamic, 64)
for (int row = 0; row < M; ++row) {
    double acc = 0.0;
    for (int k = row_ptr[row]; k < row_ptr[row + 1]; ++k) {
        acc += values[k] * x[col_idx[k]]; // Đọc gián tiếp x[col_idx[k]] -> Memory-Bound!
    }
    y[row] = acc;
}
```

## Thách thức hiệu năng của SpMV trên GPU

1. **Memory-Bound cực độ**: Cường độ số học $I \approx 0.17\text{ FLOP/byte}$ (mỗi phép nhân-cộng phải đọc `values[k]`, `col_idx[k]` và đọc ngẫu nhiên `x[col_idx[k]]`).
2. **Lệch tải hàng (Row-Length Skew)**: Trong đồ thị Power-Law (một vài đỉnh có bậc $10^5$, đa số đỉnh bậc 5), gán 1 luồng/hàng gây Warp Divergence nặng → dùng **CSR-Vector** (1 Warp/hàng với `__shfl_down_sync`) hoặc thư viện chuẩn công nghiệp **`cuSPARSE` / `PETSc` / `Trilinos`**.

## Bài tập

1. **Tính bộ nhớ của CSR**: Một ma trận $10^5 \times 10^5$ có trung bình 10 phần tử khác 0 trên mỗi hàng (`double` 8B, chỉ số `int` 4B). So sánh dung lượng lưu trữ dày vs CSR.
   <details><summary>Lời giải gợi ý</summary>
   - Dày: $10^{10} \times 8\text{ B} = \mathbf{80\text{ GB}}$.
   - CSR ($\text{nnz} = 10^6$): `values` ($8\text{ MB}$) + `col_idx` ($4\text{ MB}$) + `row_ptr` ($0.4\text{ MB}$) = **12.4 MB** — nhỏ hơn **6,450×**!
   </details>
