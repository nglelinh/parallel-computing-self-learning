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

## Bốn điều kiện của Deadlock và công cụ gỡ lỗi đa luồng chuyên nghiệp

Lỗi đa luồng nguy hiểm nhất là **Heisenbug**: chạy ở máy cá nhân 100 lần đều đúng, lên máy chủ thật mới thỉnh thoảng sai hoặc treo cứng! Hai loại lỗi kinh điển là **Data Race** (2+ luồng truy cập cùng vùng nhớ, ít nhất 1 ghi, không đồng bộ) và **Deadlock** (khóa chết).

![Chu trình chờ vòng Deadlock giữa 2 luồng và 2 Mutex (khắc phục bằng khóa theo thứ tự cố định)]({{ site.baseurl }}/public/images/diagrams/svg/04_04_deadlock_cycle.svg)

## Phá vỡ Deadlock trong 1 dòng với `std::scoped_lock` (C++17)

Deadlock chỉ xảy ra khi đồng thời thỏa mãn **4 điều kiện Coffman**: (1) Loại trừ lẫn nhau, (2) Giữ và chờ (Hold & Wait), (3) Không thu hồi khóa, và (4) Chờ vòng tròn (Circular Wait). Cách triệt tiêu đơn giản nhất là **phá vỡ điều kiện 4** bằng **thứ tự khóa cố định** hoặc dùng **`std::scoped_lock`** (tự động chạy thuật toán tránh deadlock khi khóa nhiều Mutex cùng lúc):

```cpp
// NGUY HIỂM: Luồng 1 khóa (A -> B), Luồng 2 khóa (B -> A) => DEADLOCK!
// AN TOÀN TUYỆT ĐỐI (C++17): Khóa đồng thời nhiều Mutex không bao giờ Deadlock
void transfer(Account& from, Account& to, double amount) {
    if (&from == &to) return;
    std::scoped_lock lock(from.mtx, to.mtx);
    from.balance -= amount;
    to.balance   += amount;
}
```

## Vũ khí gỡ lỗi: ThreadSanitizer (TSan)

Đừng bao giờ cố "đọc mắt" tìm Data Race trên hàng nghìn dòng mã! Trình biên dịch GCC/Clang tích hợp sẵn **ThreadSanitizer (`-fsanitize=thread`)** phát hiện chính xác từng dòng mã gây Data Race và báo cáo cả stack trace của 2 luồng xung đột:

```bash
g++ -O1 -g -fsanitize=thread -pthread app.cpp -o app_tsan
./app_tsan
```

## Bài tập

1. **Khác biệt giữa Deadlock và Livelock**: Nêu ngắn gọn điểm khác biệt cốt lõi giữa Deadlock và Livelock.
   <details><summary>Lời giải gợi ý</summary>
   Trong **Deadlock**, các luồng bị chặn (ngủ) vĩnh viễn không đổi trạng thái. Trong **Livelock**, các luồng vẫn đang chạy (đốt CPU) và liên tục nhường nhau (ví dụ cùng nhả khóa rồi thử lại đồng bộ) nhưng không luồng nào tiến triển được.
   </details>
