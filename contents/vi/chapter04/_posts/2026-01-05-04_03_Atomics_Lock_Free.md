---
layout: post
title: "Atomic và lập trình lock-free"
chapter: '04'
order: 3
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Loại bỏ khóa Mutex bằng lệnh phần cứng Compare-And-Swap (CAS) và cái bẫy bộ nhớ tái sắp xếp."
---

Khi luồng đang giữ Mutex bị hệ điều hành tạm dừng (preempted), toàn bộ các luồng khác đứng chết trân theo. Với các cấu trúc dữ liệu hiệu năng cao (bộ đếm, ngăn xếp, hàng đợi), ta muốn **không dùng khóa** mà vẫn an toàn tuyệt đối.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng Lệnh nguyên tử & CAS (Compare-And-Swap):** Thay vì khóa cả đoạn mã, phần cứng cung cấp phép thử `compare_exchange_weak(expected, desired)`: chỉ ghi `desired` vào `x` nếu `x` vẫn bằng `expected`; nếu luồng khác vừa chen vào sửa `x`, lệnh trả về `false`, cập nhật `expected` và ta tính lại `desired` trong vòng `while`. Bảo đảm **lock-free**: ít nhất một luồng luôn tiến triển dù các luồng khác bị tạm dừng!

![Vòng lặp Compare-And-Swap (CAS) cập nhật biến nguyên tử không cần khóa]({{ site.baseurl }}/public/images/diagrams/svg/04_03_atomic_cas_loop.svg)
*Vòng lặp Compare-And-Swap (CAS) cập nhật biến nguyên tử không cần khóa*

<div class="textbook-definition" markdown="1">
**Thứ tự bộ nhớ (Memory Ordering).** Trình biên dịch và CPU có thể đảo thứ tự lệnh độc lập để chạy nhanh hơn. Trong C++: `memory_order_relaxed` chỉ bảo đảm tính nguyên tử; cặp `release`–`acquire` thiết lập quan hệ *happens-before* giữa luồng ghi và luồng đọc; `seq_cst` (mặc định) bảo đảm thứ tự tuần tự toàn cục.
</div>

```cpp
// Cập nhật giá trị lớn nhất toàn cục không cần mutex bằng CAS
void atomic_max(std::atomic<double>& max_val, double v) {
    double old = max_val.load(std::memory_order_relaxed);
    while (old < v && !max_val.compare_exchange_weak(old, v)) {}
}
```

## Kiểm chứng nhanh bằng số liệu

Với `atomic_max` khi chỉ có ít luồng cùng cập nhật cực đại, $99\%$ lời gọi thoát ngay ở phép so sánh `old < v` mà **không hề phát tín hiệu ghi lên bus cache** — nhanh gấp nhiều lần so với khóa Mutex!

## Bài tập tự kiểm tra

1. Giải thích ngắn gọn **Bài toán ABA** trong ngăn xếp lock-free dùng CAS trên con trỏ.
2. Khi nào ta dùng `compare_exchange_weak` thay vì `compare_exchange_strong`?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Luồng 1 đọc đỉnh `A`, bị tạm dừng; Luồng 2 pop `A`, pop `B`, rồi cấp phát lại đúng địa chỉ `A` đẩy vào đỉnh. Luồng 1 tỉnh dậy thấy đỉnh vẫn là `A` nên CAS tưởng không có gì đổi, nhưng cấu trúc bên dưới đã thay đổi (khắc phục bằng bộ đếm phiên bản tagged pointer).
2. Dùng `weak` khi đã nằm sẵn trong vòng lặp `while` (nhanh hơn trên kiến trúc ARM dùng LL/SC).

</details>
