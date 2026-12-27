---
layout: post
title: "Pthreads và C++ threads"
chapter: '04'
order: 1
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Quản lý vòng đời luồng hệ điều hành, truyền dữ liệu an toàn và vì sao dùng chung Heap nhưng tách riêng Stack."
---

Tạo tiến trình mới bằng `fork()` nặng nề vì phải nhân bản bảng trang và cô lập hoàn toàn bộ nhớ — muốn trao đổi mảng lớn phải copy qua pipe/socket. **Vấn đề:** làm sao nhiều luồng thực thi chia sẻ trực tiếp cùng một mảng dữ liệu với chi phí tạo thấp nhất?

## Ý tưởng cốt lõi của lời giải

**Ý tưởng Luồng (Threads):** Cho nhiều luồng cùng sống trong **một tiến trình duy nhất** — chia sẻ chung Code, Global và Heap, chỉ tách riêng **Stack** (biến cục bộ) và **Thanh ghi** (Program Counter). Trong C++ hiện đại, `std::thread` (hoặc `std::jthread` từ C++20 tự động `join()`) bọc gọn Pthreads với kiểm tra kiểu chặt chẽ.

![Mô hình bộ nhớ đa luồng: Heap & Global dùng chung, mỗi luồng có Stack & thanh ghi riêng]({{ site.baseurl }}/public/images/diagrams/svg/04_01_process_threads_memory.svg)
*Mô hình bộ nhớ đa luồng: Heap & Global dùng chung, mỗi luồng có Stack & thanh ghi riêng*

<div class="textbook-statement" markdown="1">
**Quy tắc vàng vòng đời luồng.** Mọi `std::thread` đã khởi chạy bắt buộc phải được gọi `.join()` (chờ xong) hoặc `.detach()` trước khi đối tượng hủy; quên gọi sẽ khiến chương trình gọi `std::terminate()` lập tức!
</div>

```cpp
#include <thread>
#include <vector>

void worker(int tid, const std::vector<double>& a, double& partial) {
    double s = 0.0; // Biến cục bộ trên Stack riêng -> không xung đột!
    for (size_t i = tid; i < a.size(); i += 4) s += a[i];
    partial = s;
}

std::vector<std::thread> ts;
double partials[4]{};
for (int t = 0; t < 4; ++t)
    ts.emplace_back(worker, t, std::cref(a), std::ref(partials[t]));
for (auto& th : ts) th.join();
```

## Kiểm chứng nhanh bằng số liệu

Chi phí tạo 1 luồng `std::thread` chỉ khoảng $10\text{–}30\,\mu\text{s}$. Vì vậy nếu mỗi tác vụ chỉ chạy $5\,\mu\text{s}$, đừng tạo/hủy luồng liên tục mà hãy dùng **Thread Pool** tạo sẵn 1 lần.

## Bài tập tự kiểm tra

1. Điều gì xảy ra nếu trong vòng lặp tạo 4 luồng Pthreads, bạn truyền con trỏ `&t` (địa chỉ biến chạy `t`) cho cả 4 luồng?
2. Tại sao đoạn code trên phải dùng `std::ref(partials[t])` thay vì truyền `partials[t]` trực tiếp?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Race condition: trước khi luồng kịp đọc `*arg`, vòng lặp chính đã tăng `t` lên giá trị mới, khiến nhiều luồng đọc trùng cùng một `tid`.
2. `std::thread` mặc định copy tham số theo giá trị; cần `std::ref` để truyền tham chiếu thật.

</details>
