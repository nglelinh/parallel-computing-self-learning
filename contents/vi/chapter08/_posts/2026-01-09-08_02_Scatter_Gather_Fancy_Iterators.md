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

## Scatter, Gather và Hợp nhất Kernel bằng Fancy Iterators

Trong tính toán dữ liệu lớn trên GPU, ta thường xuyên cần hoán vị dữ liệu theo mảng chỉ số `map`:
- **Gather (`out[i] = in[map[i]]`)**: Luồng `i` đọc từ địa chỉ gián tiếp `map[i]` và ghi liên tiếp ra `out[i]` — **an toàn tuyệt đối, không Data Race**, dễ tối ưu.
- **Scatter (`out[map[i]] = in[i]`)**: Nhiều luồng có thể ghi trùng vào cùng `map[i]` gây **Race Condition** nếu `map` không đơn ánh; khi có thể hãy chuyển bài toán sang dạng Gather!

![Kernel Fusion với Fancy Iterators]({{ site.baseurl }}/public/images/diagrams/svg/08_02_thrust_fancy_iterators_fusion.svg)

## Fancy Iterators: Tạo dữ liệu ảo ngay trong thanh ghi (0 Byte HBM!)

Các **Fancy Iterators** của Thrust (`counting_iterator`, `transform_iterator`, `zip_iterator`, `permutation_iterator`) sinh giá trị **ngay khi đọc trong thanh ghi** mà không hề cấp phát mảng trong VRAM:

```cpp
#include <thrust/iterator/counting_iterator.h>
#include <thrust/iterator/zip_iterator.h>
#include <thrust/transform.h>

// Kết hợp nhiều mảng SoA bằng zip_iterator mà không cần tạo struct trung gian trên HBM!
auto begin = thrust::make_zip_iterator(thrust::make_tuple(d_x.begin(), d_y.begin()));
auto end   = thrust::make_zip_iterator(thrust::make_tuple(d_x.end(),   d_y.end()));
```

## Bài tập

1. **Tính VRAM tiết kiệm với `counting_iterator`**: Để tính tổng $\sum_{i=0}^{N-1} \sin(i \cdot h)$ với $N = 10^8$, dùng `thrust::make_counting_iterator(0)` kết hợp `transform_reduce` tiết kiệm được bao nhiêu MB VRAM so với tạo mảng chỉ số `int idx[N]`?
   <details><summary>Lời giải gợi ý</summary>
   Tiết kiệm trọn vẹn $10^8 \times 4\text{ B} = \mathbf{400\text{ MB}}$ VRAM và loại bỏ hoàn toàn 400 MB băng thông đọc mảng chỉ số từ HBM!
   </details>
