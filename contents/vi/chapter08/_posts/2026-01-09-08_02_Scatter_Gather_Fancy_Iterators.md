---
layout: post
title: "Scatter, Gather, Fancy Iterators và Kernel Fusion"
chapter: '08'
order: 2
lang: vi
categories: [chapter08]
lesson_type: required
excerpt: "Tránh lãng phí băng thông DRAM cho mảng trung gian bằng Fancy Iterators (zip, counting, transform) và cách kết hợp Thrust với kernel CUDA tự viết."
---

## Bài toán: Chuỗi phép gọi thư viện rời rạc tạo ra hàng loạt mảng trung gian trên DRAM

Giả sử bạn cần tính tích vô hướng $\sum_i x_i y_i$. Nếu gọi `thrust::transform` để nhân `x` với `y` rồi ghi vào mảng trung gian `tmp`, sau đó mới gọi `thrust::reduce(tmp)`, bạn đã phát sinh thêm $N$ lần ghi và $N$ lần đọc `tmp` qua Global Memory chậm chạp. Ở các bài toán băng thông bị nghẽn (memory-bound), thao tác thừa này làm chậm chương trình gần **gấp đôi**!

## Ý tưởng cốt lõi: Kernel Fusion bằng Fancy Iterators

**Fancy Iterators** trong Thrust (`counting_iterator`, `zip_iterator`, `transform_iterator`, `permutation_iterator`) không cấp phát bất kỳ mảng nào trong DRAM — chúng chỉ tính giá trị *ngay trên thanh ghi* khi kernel đang đọc dữ liệu. Nhờ đó, nhiều phép toán (nhân + cộng dồn, hoặc đánh chỉ số + ánh xạ) được **hợp nhất (fuse)** vào đúng **1 kernel duy nhất**.

![Kernel Fusion với Fancy Iterators]({{ site.baseurl }}/public/images/diagrams/svg/08_02_thrust_fancy_iterators_fusion.svg)

## Kết hợp mượt mà giữa Thrust và Kernel CUDA thuần

Khi cần truyền dữ liệu từ `thrust::device_vector` vào một kernel CUDA tự viết (ví dụ khi Thrust chưa hỗ trợ một stencil phức tạp), ta lấy con trỏ thô bằng **`thrust::raw_pointer_cast`**:

```cpp
thrust::device_vector<float> d_x(N), d_y(N);
// 1. Dùng Thrust cho phần chuẩn (không cấp phát mảng trung gian):
float dot = thrust::inner_product(d_x.begin(), d_x.end(), d_y.begin(), 0.0f);

// 2. Lấy con trỏ thô để chạy kernel CUDA tùy chỉnh mà không cần copy dữ liệu:
float* raw_x = thrust::raw_pointer_cast(d_x.data());
myCustomKernel<<<grid, block>>>(raw_x, N);
```

Ngoài ra, **Gather** (`out[i] = in[map[i]]`) luôn an toàn cho song song hóa vì các luồng ghi vào các vị trí `out[i]` riêng biệt, trong khi **Scatter** (`out[map[i]] = in[i]`) có thể gây race condition nếu `map` có hai chỉ số trùng nhau.

## Tự kiểm tra

1. Tính tích vô hướng hai vector dài $N = 10^7$ số `float`: phiên bản không hợp nhất (`transform` $\to$ `tmp` $\to$ `reduce`) tốn tổng cộng bao nhiêu MB lưu lượng DRAM so với phiên bản hợp nhất (`inner_product`)?
2. Giữa Gather và Scatter, phép toán nào có thể gây *data race* khi mảng chỉ số `map` chứa giá trị trùng lặp?
