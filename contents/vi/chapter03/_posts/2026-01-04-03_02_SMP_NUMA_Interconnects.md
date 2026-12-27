---
layout: post
title: "SMP, NUMA, mạng liên kết"
chapter: '03'
order: 2
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Tại sao trên máy chủ 2 socket, khởi tạo mảng trên 1 luồng lại làm nửa còn lại chạy chậm hẳn."
---

Trên máy tính cá nhân 1 CPU, mọi nhân cách RAM một khoảng thời gian như nhau (**SMP/UMA**). Nhưng trên máy chủ 2–4 socket (64–256 nhân), không thể nối tất cả vào một bộ điều khiển RAM duy nhất mà không tắc nghẽn. Phần cứng gắn RAM trực tiếp vào từng socket (**NUMA**): đọc RAM cục bộ tốn ~70 ns, còn đọc xuyên sang RAM của socket bên cạnh tốn ~130–200 ns và nghẽn đường liên kết UPI/xGMI.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết (Chính sách First-Touch):** Hệ điều hành Linux cấp phát trang bộ nhớ vật lý trên socket của **luồng đầu tiên chạm (ghi) vào trang đó**. Vì vậy, đừng khởi tạo mảng bằng vòng lặp tuần tự trên luồng 0 rồi mới chạy song song — hãy **khởi tạo mảng bằng chính vòng lặp `#pragma omp parallel for` cùng lịch chia** với vòng lặp tính toán!

![So sánh SMP (truy cập đồng đều) và NUMA (RAM gắn theo từng Socket)]({{ site.baseurl }}/public/images/diagrams/svg/03_02_smp_vs_numa.svg)
*So sánh SMP (truy cập đồng đều) và NUMA (RAM gắn theo từng Socket)*

<div class="textbook-statement" markdown="1">
**Quy tắc First-Touch trên máy NUMA.** Luồng nào ghi vào trang bộ nhớ đầu tiên, trang đó nằm tại RAM cục bộ của socket chứa luồng ấy. Khởi tạo song song giúp tăng băng thông thực tế gần gấp đôi trên máy chủ 2 socket!
</div>

```cpp
// ĐÚNG chuẩn First-Touch trên NUMA: khởi tạo song song đúng lịch chia!
#pragma omp parallel for schedule(static)
for (long i = 0; i < N; ++i) A[i] = 0.0;
```

## Kiểm chứng nhanh bằng số liệu

Trên máy chủ 2 socket (mỗi socket băng thông $150\text{ GB/s}$, tổng $300\text{ GB/s}$): khởi tạo tuần tự dồn toàn bộ $100\%$ dữ liệu vào Socket 0 ⇒ băng thông hiệu dụng chỉ đạt $\approx 150\text{ GB/s}$. Khởi tạo song song First-Touch đạt $\approx 285\text{ GB/s}$.

## Bài tập tự kiểm tra

1. Vì sao lệnh `calloc()` (hoặc chỉ `malloc()` mà chưa ghi) chưa quyết định trang nhớ nằm ở socket nào?
2. Mạng liên kết (Crossbar, Ring, Mesh) đánh đổi điều gì giữa độ trễ và chi phí phần cứng?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Linux cấp phát trang vật lý lười (lazy allocation) khi có page fault ở lần ghi đầu tiên.
2. Crossbar có độ trễ thấp nhất nhưng chi phí $O(P^2)$; Ring rẻ ($O(P)$) nhưng đường kính $O(P)$; 2D Mesh dung hòa với đường kính $O(\sqrt{P})$.

</details>
