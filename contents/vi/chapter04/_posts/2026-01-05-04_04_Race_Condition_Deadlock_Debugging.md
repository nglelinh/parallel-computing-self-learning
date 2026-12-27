---
layout: post
title: "Race condition, deadlock, gỡ lỗi luồng"
chapter: '04'
order: 4
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Nhận diện 4 điều kiện gây Deadlock và cách dùng ThreadSanitizer (TSan) tóm gọn lỗi song song khó tái hiện."
---

Lỗi song song là cơn ác mộng của kỹ sư phần mềm vì chúng mang tính **không tất định (non-deterministic)**: chạy thử 99 lần đúng, đến lần thứ 100 trên máy khách hàng mới sai kết quả (**Data Race**) hoặc treo cứng cả hệ thống (**Deadlock**). Thêm `printf` để debug đôi khi lại làm lỗi biến mất (*Heisenbug*)!

## Ý tưởng cốt lõi của lời giải

**Ý tưởng phòng ngừa & săn lỗi có hệ thống:**

- **Phá Deadlock ngay từ thiết kế:** Deadlock chỉ xảy ra khi hội đủ 4 điều kiện Coffman (*độc quyền, giữ-và-chờ, không thu hồi, chờ vòng*). Chỉ cần phá vỡ **chờ vòng** bằng quy tắc **luôn khóa các Mutex theo cùng một thứ tự toàn cục** (hoặc dùng `std::scoped_lock(m1, m2)` trong C++17).
- **Phát hiện tự động bằng ThreadSanitizer (TSan):** Biên dịch với `-fsanitize=thread -g` để trình biên dịch chèn kiểm tra mọi truy cập bộ nhớ và chỉ đích danh dòng code gây Data Race!

![Chu trình chờ vòng Deadlock giữa 2 luồng và 2 Mutex (khắc phục bằng khóa theo thứ tự cố định)]({{ site.baseurl }}/public/images/diagrams/svg/04_04_deadlock_cycle.svg)
*Chu trình chờ vòng Deadlock giữa 2 luồng và 2 Mutex (khắc phục bằng khóa theo thứ tự cố định)*

<div class="textbook-definition" markdown="1">
**Data Race (C++ Standard).** Hai luồng cùng truy cập một vị trí bộ nhớ không đồng bộ, trong đó **ít nhất một luồng là phép ghi** và không có quan hệ *happens-before* giữa chúng. Trong C++, Data Race gây ra *Undefined Behavior*!
</div>

```bash
# Bắt Data Race tự động bằng ThreadSanitizer (GCC / Clang)
g++ -O1 -g -fsanitize=thread -pthread buggy.cpp -o buggy_tsan
./buggy_tsan
```

## Kiểm chứng nhanh bằng số liệu

Trong bài toán chuyển tiền giữa tài khoản `from` và `to`: nếu Luồng 1 gọi `transfer(A, B)` (khóa A rồi B) cùng lúc Luồng 2 gọi `transfer(B, A)` (khóa B rồi A) ⇒ Deadlock ngay lập tức. Thay bằng `std::scoped_lock lk(from.mtx, to.mtx);` loại bỏ hoàn toàn nguy cơ chờ vòng!

## Bài tập tự kiểm tra

1. Nếu hai luồng chỉ cùng *đọc* một biến toàn cục không khóa, có phải là Data Race không?
2. Tại sao nên bật `-O1 -g` khi chạy `-fsanitize=thread`?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Không, vì không có luồng nào ghi.
2. `-g` giữ số dòng mã nguồn để báo lỗi rõ ràng, còn `-O1` giữ tốc độ chạy chấp nhận được trong khi không làm méo stack trace.

</details>
