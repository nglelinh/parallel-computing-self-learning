---
layout: post
title: "Vì sao dùng hệ song song: tốc độ, bộ nhớ, xử lý phân tán"
chapter: '01'
order: 1
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Bức tường công suất (Power Wall) năm 2004 và 3 động lực buộc ngành CNTT chuyển sang song song."
---

Trước năm 2004, muốn phần mềm chạy nhanh gấp đôi, lập trình viên chỉ cần đợi 18 tháng mua CPU xung nhịp cao hơn. Nhưng công suất tỏa nhiệt động của chip tỷ lệ với $P \propto C V^2 f$, còn điện áp $V$ không thể giảm mãi do dòng rò. Khi xung nhịp chạm ngưỡng ~4 GHz, chip nóng như bếp điện — đó là **Bức tường Công suất (Power Wall)**.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng của phần cứng hiện đại:** Thay vì 1 nhân chạy ở $f$ với điện áp cao $V$, đặt 2 (hoặc hàng chục) nhân chạy ở xung nhịp thấp hơn $0{,}7f$ và điện áp thấp hơn $0{,}7V$. Nhờ $V^2 f$ giảm theo lập phương ($0{,}7^3 \approx 0{,}34$), tổng thông lượng tăng lên trong cùng ngân sách nhiệt! Ngoài tốc độ, hệ song song còn giải quyết **dung lượng bộ nhớ** (gộp RAM/VRAM nhiều máy cho mô hình trăm tỷ tham số) và **tính phân tán tự nhiên** của dữ liệu.

![Xung nhịp đơn nhân chạm trần công suất (~2004) mở ra kỷ nguyên đa nhân và GPU]({{ site.baseurl }}/public/images/diagrams/svg/01_01_power_wall_multicore.svg)
*Xung nhịp đơn nhân chạm trần công suất (~2004) mở ra kỷ nguyên đa nhân và GPU*

<div class="textbook-statement" markdown="1">
**Công thức công suất động CMOS.** $P_{\text{dyn}} = \alpha C V^2 f$. Giảm tần số và điện áp $20\%$ trên mỗi nhân giúp giảm gần một nửa công suất mỗi nhân ($0{,}8^3 = 0{,}512$), cho phép đóng gói gấp đôi số nhân trong cùng giới hạn nhiệt TDP.
</div>

## Kiểm chứng nhanh bằng số liệu

Một mô hình ngôn ngữ 70 tỷ tham số ở độ chính xác FP16 chiếm $70 \times 10^9 \times 2\text{ B} = 140\text{ GB}$ chỉ riêng trọng số. Một GPU 80 GB không thể chứa nổi — buộc phải chạy song song trên ít nhất 2–4 GPU dù ta không quan tâm tốc độ.

## Bài tập tự kiểm tra

1. Nếu giảm cả $V$ và $f$ đi $30\%$ (còn $0{,}7$ lần), công suất động của một nhân giảm còn bao nhiêu phần trăm?
2. Kể tên 2 bài toán bắt buộc phải dùng hệ song song vì lý do **bộ nhớ**, không chỉ vì tốc độ.

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. $0{,}7^3 = 0{,}343$ (tức giảm còn $34{,}3\%$ công suất cũ, tiết kiệm $65{,}7\%$). 
2. Huấn luyện/suy luận LLM trăm tỷ tham số; mô phỏng thời tiết toàn cầu với lưới 3D hàng tỷ ô.

</details>
