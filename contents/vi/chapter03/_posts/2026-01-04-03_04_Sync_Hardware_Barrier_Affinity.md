---
layout: post
title: "Phần cứng đồng bộ, cài đặt barrier, affinity, số luồng"
chapter: '03'
order: 4
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Cách phần cứng hỗ trợ lệnh nguyên tử, cài đặt rào chắn Barrier không bị kẹt và ghim luồng đúng nhân vật lý."
---

## Rào chắn đồng bộ (Barrier), Khóa phần cứng & Ghim nhân (Thread Affinity)

Để các luồng phối hợp chính xác trên phần cứng đa nhân, CPU cung cấp các lệnh nguyên tử mức phần cứng (như `LOCK CMPXCHG` trên x86-64 hay cặp `LL/SC` trên ARM) — nền tảng xây dựng Mutex, Spinlock và **Barrier**.

![Cơ chế đồng bộ Rào chắn (Barrier): mọi luồng dừng đợi cho tới khi luồng cuối cùng chạm vạch]({{ site.baseurl }}/public/images/diagrams/svg/03_04_barrier_sync.svg)

## Chi phí của Barrier và kỹ thuật Sense-Reversing Barrier

Tại một điểm Barrier (`#pragma omp barrier` hay `std::barrier`), không luồng nào được đi tiếp cho tới khi **toàn bộ $p$ luồng** đều chạm vạch.
- Nếu cài đặt Barrier ngây thơ bằng 1 biến đếm `atomic count++` và vòng `while (count < p);`, toàn bộ $p$ nhân sẽ liên tục tranh chấp cùng 1 Cache Line (`O(p)` lưu lượng bus) và dễ hỏng nếu tái sử dụng Barrier trong vòng lặp!
- **Sense-Reversing Barrier** đảo cờ boolean cục bộ mỗi vòng lặp để tái sử dụng an toàn; trên quy mô hàng trăm nhân, **Tree / Dissemination Barrier** giảm độ trễ từ $O(p)$ xuống $O(\log p)$.

## Ghim luồng vào nhân (Thread Affinity / Pinning)

Nếu không ghim luồng, bộ lập lịch hệ điều hành có thể di chuyển (migrate) một luồng từ Core 2 sang Core 19 (thậm chí sang Socket khác!) giữa chừng, làm **nguội toàn bộ L1/L2 Cache** và phá vỡ tính cục bộ NUMA. Với OpenMP, chỉ cần đặt biến môi trường chuẩn:

```bash
export OMP_PROC_BIND=close   # Hoặc spread để trải đều qua các Socket / tận dụng băng thông RAM
export OMP_PLACES=cores      # Mỗi luồng ghim vào 1 nhân vật lý riêng
```

- **`close`**: Đặt các luồng gần nhau trên cùng Socket — tốt khi các luồng chia sẻ nhiều dữ liệu trong L3 Cache.
- **`spread`**: Trải đều luồng ra các Socket khác nhau — tối đa hóa **tổng băng thông RAM** cho bài toán Memory-Bound.

## Bài tập

1. **Chọn `close` hay `spread`**: Bạn chạy 8 luồng OpenMP cho bài toán Memory-Bound (SAXPY) trên máy chủ 2-Socket (mỗi Socket 16 nhân). Nên đặt `OMP_PROC_BIND=close` hay `spread`?
   <details><summary>Lời giải gợi ý</summary>
   Chọn **`spread`** (4 luồng trên Socket 0, 4 luồng trên Socket 1) để khai thác đồng thời băng thông bộ nhớ của **cả hai Socket** (gấp đôi băng thông so với dồn hết 8 luồng lên 1 Socket!).
   </details>

2. **Spinlock vs Mutex ngủ (Blocking)**: Khi nào nên dùng Spinlock (chờ bận) thay vì Mutex của hệ điều hành?
   <details><summary>Lời giải gợi ý</summary>
   Chỉ dùng Spinlock khi vùng găng cực ngắn (vài chục nano-giây, ít hơn chi phí context switch ~2 µs) và số luồng $\le$ số nhân vật lý (nếu quá tải nhân, luồng giữ khóa bị ngủ trong khi luồng chờ đốt 100% CPU vô ích).
   </details>
