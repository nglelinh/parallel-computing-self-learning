---
layout: post
title: "Ôn C/C++, mảng và bố trí bộ nhớ"
chapter: '00'
order: 3
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Tại sao hai vòng lặp tính cùng một kết quả trên ma trận lại chênh tốc độ tới 5–10 lần do bố trí bộ nhớ."
---

## RAM thực chất là một mảng 1 chiều phẳng

Dù bạn khai báo ma trận 2D `double A[M][N]`, cây nhị phân, hay mảng cấu trúc, bộ nhớ vật lý (RAM) chỉ là một dãy byte đánh số tuyến tính từ `0x0000` trở đi. Cách bạn ánh xạ dữ liệu vào dãy 1D này quyết định trực tiếp **tỷ lệ trúng Cache (Cache Hit Rate)** — yếu tố thường tạo ra chênh lệch tốc độ **5× đến 20×** ngay cả trên **1 nhân CPU duy nhất** trước khi nói đến đa luồng!

![Bố trí mảng 2D trong RAM: Row-Major (C/C++) so với Column-Major]({{ site.baseurl }}/public/images/diagrams/svg/00_02_row_vs_col_major.svg)

## Row-Major (C/C++/Python NumPy) vs Column-Major (Fortran/MATLAB)

Trong C/C++, ma trận $M \times N$ được trải phẳng theo từng **hàng liên tiếp (Row-Major)**: phần tử $A[i][j]$ nằm tại chỉ số tuyến tính:

$$\text{offset}(i, j) = i \times N + j$$

Mỗi khi CPU đọc `A[i][j]`, phần cứng kéo cả một **Cache Line 64 byte** (chứa 8 số `double` liên tiếp `A[i][j..j+7]`) vào L1 Cache. Vì thế:

- **Duyệt theo hàng (`i` ngoài, `j` trong)**: Bước nhảy bộ nhớ là **stride-1** (8 byte). Đọc 1 lần bị miss, 7 phần tử tiếp theo đều trúng L1 Cache (~1 ns) và được bộ nạp trước (Hardware Prefetcher) tải sẵn.
- **Duyệt theo cột (`j` ngoài, `i` trong)**: Bước nhảy bộ nhớ là $N \times 8$ byte. Với $N = 4096$ (bước nhảy 32 KB), **mọi phép đọc đều gây Cache Miss**, lãng phí 7/8 dung lượng mỗi Cache Line!

```cpp
// ĐÚNG (Row-Major, stride-1): ~10-15x nhanh hơn với N = 4096!
double sum_row_major(const std::vector<double>& A, int M, int N) {
    double s = 0.0;
    for (int i = 0; i < M; ++i)
        for (int j = 0; j < N; ++j)
            s += A[(size_t)i * N + j];
    return s;
}

// KÉM (Column-Major trên mảng Row-Major): Cache Miss ở mọi phần tử!
double sum_col_major(const std::vector<double>& A, int M, int N) {
    double s = 0.0;
    for (int j = 0; j < N; ++j)
        for (int i = 0; i < M; ++i)
            s += A[(size_t)i * N + j];
    return s;
}
```

## Con trỏ phẳng (`std::vector<double>`) vs Mảng con trỏ (`vector<vector<double>>`)

Một sai lầm rất phổ biến trong C++ hiệu năng cao là biểu diễn ma trận bằng `std::vector<std::vector<double>>`:

| Tiêu chí | `vector<vector<double>>` | Mảng phẳng `vector<double>(M * N)` |
|---|---|---|
| Cấp phát bộ nhớ | $M + 1$ lần `malloc` rời rạc trên Heap | **1 vùng nhớ liên tiếp duy nhất** |
| Số lần giải tham chiếu con trỏ | 2 lần (`A[i]` rồi `[j]`) | **1 phép tính địa chỉ `i * N + j`** |
| Tương thích CUDA / MPI / BLAS | Không thể `cudaMemcpy` hay `MPI_Send` trực tiếp | Truyền thẳng `A.data()` chỉ trong 1 lệnh! |
| Hiệu suất Prefetcher & TLB | Kém (nhiều trang nhớ phân mảnh) | Tối ưu tuyệt đối |

## Căn lề bộ nhớ (Alignment), Padding & `restrict`

- **Struct Padding**: Trình biên dịch C++ tự chèn byte đệm để mỗi trường nằm ở địa chỉ chia hết cho kích thước của nó. Sắp xếp các trường từ lớn xuống nhỏ (`double` → `int` → `char`) giúp thu gọn kích thước struct và nhồi được nhiều phần tử hơn vào mỗi Cache Line 64B.
- **Căn lề SIMD & Cache Line**: Dùng `alignas(64)` để ép biến/mảng bắt đầu đúng ranh giới 64 byte (tránh False Sharing và tối ưu lệnh tải vector AVX2/AVX-512).
- **Pointer Aliasing (`__restrict__`)**: Khi hai con trỏ `float* a, float* b` có thể trỏ chồng lấn nhau, trình biên dịch không dám tự động vector hóa vòng lặp. Từ khóa `__restrict__` (GCC/Clang/NVCC) cam kết các con trỏ không chồng lấn, mở khóa tối ưu SIMD.

## Bài tập

1. **Tính kích thước Struct sau Padding**: So sánh `sizeof(S1)` và `sizeof(S2)` với `struct S1 { char a; double b; char c; };` và `struct S2 { double b; char a; char c; };`.
   <details><summary>Lời giải gợi ý</summary>
   `S1` tốn **24 byte** (1B `a` + 7B pad + 8B `b` + 1B `c` + 7B pad). `S2` chỉ tốn **16 byte** (8B `b` + 1B `a` + 1B `c` + 6B pad) — tiết kiệm 33% RAM và băng thông!
   </details>

2. **Chuyển đổi ma trận 3D phẳng**: Viết công thức ánh xạ chỉ số tuyến tính cho tensor 3D kích thước $D \times H \times W$ lưu Row-Major tại tọa độ $(d, r, c)$.
   <details><summary>Lời giải gợi ý</summary>
   $\text{idx}(d, r, c) = (d \times H + r) \times W + c$. Chiều thay đổi nhanh nhất là $c$ (vòng lặp trong cùng).
   </details>

3. **Tác động của vòng lặp `i-k-j` trong nhân ma trận CPU**: Tại sao đổi thứ tự vòng lặp nhân ma trận $C[i][j] \mathrel{+}= A[i][k] \cdot B[k][j]$ từ `i-j-k` sang `i-k-j` lại chạy nhanh gấp **5–10×** trên CPU?
   <details><summary>Lời giải gợi ý</summary>
   Ở thứ tự `i-j-k`, vòng lặp trong cùng theo `k` đọc `B[k][j]` theo cột (stride-$N$, cache miss liên tục). Đổi sang `i-k-j`, vòng trong cùng theo `j` giữ `A[i][k]` cố định trong thanh ghi và duyệt cả `B[k][j]` lẫn `C[i][j]` theo hàng (stride-1, 100% thân thiện Cache & SIMD!).
   </details>
