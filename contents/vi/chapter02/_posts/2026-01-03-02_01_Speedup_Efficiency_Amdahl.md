---
layout: post
title: "Speedup, hiệu suất, định luật Amdahl"
chapter: '02'
order: 1
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Tại sao tăng từ 1 lên 1.000 nhân mà chương trình chỉ nhanh gấp 10 lần — giải mã Định luật Amdahl."
---

Một đội kỹ sư tối ưu hóa xong 90% thời gian chạy của chương trình lên GPU 1000 nhân, hào hứng chờ tốc độ tăng 500 lần — nhưng đo thực tế chỉ nhanh hơn **chưa tới 10 lần**! **Vấn đề:** phần 10% tuần tự còn lại (đọc file, khởi tạo, đồng bộ) trở thành nút cổ chai không thể thu nhỏ.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng của Gene Amdahl (1967):** Chuẩn hóa thời gian chạy tuần tự $T_1 = 1$, tách thành phần tuần tự không thể song song $(1 - p)$ và phần song song hóa được $p$. Khi chạy trên $P$ nhân, chỉ phần $p$ giảm còn $p/P$, còn $(1-p)$ giữ nguyên. Do đó muốn tăng tốc mạnh, **việc đầu tiên phải làm là thu nhỏ phần tuần tự $(1-p)$**, không phải mua thêm nhân!

![Đường cong tăng tốc Định luật Amdahl bị chặn trần bởi phần tuần tự (1 − p)]({{ site.baseurl }}/public/images/diagrams/svg/02_01_amdahl_law_curves.svg)
*Đường cong tăng tốc Định luật Amdahl bị chặn trần bởi phần tuần tự (1 − p)*

<div class="textbook-theorem" markdown="1">
**Định luật Amdahl (Strong Scaling).** Với tỷ lệ song song $p \in [0, 1]$ và $P$ bộ xử lý:
$$
S(P) = \frac{T_1}{T_P} = \frac{1}{(1 - p) + \dfrac{p}{P}} \le \frac{1}{1 - p}, \qquad E(P) = \frac{S(P)}{P}.
$$
</div>

## Kiểm chứng nhanh bằng số liệu

Với $p = 0{,}90$:
- $P = 8$: $S(8) = 1 / (0{,}10 + 0{,}90/8) = 4{,}71\times$, hiệu suất $E(8) = 58{,}8\%$.
- $P = 1000$: $S(1000) = 1 / (0{,}10 + 0{,}0009) = 9{,}91\times$ (hiệu suất tụt xuống dưới $1\%$!).

## Bài tập tự kiểm tra

1. Muốn đạt speedup $S(64) \ge 32\times$ trên 64 nhân, phần tuần tự $(1-p)$ tối đa được phép là bao nhiêu phần trăm?
2. Tại sao đôi khi đo thực tế lại có *super-linear speedup* ($S(P) > P$)?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. $(1-p) + p/64 \le 1/32 \implies \frac{63}{64}(1-p) \le \frac{1}{64} \implies 1-p \le \frac{1}{63} \approx 1{,}59\%$.
2. Khi chia dữ liệu cho $P$ nhân, tập làm việc của mỗi nhân thu nhỏ đủ để nằm gọn trong L2/L3 cache (hiệu ứng cache), giảm mạnh cache miss so với chạy 1 nhân.

</details>

{% include interactive-frame.html path="interactives/chapter02/amdahl_gustafson.html" title="Mô phỏng tương tác: Định luật Amdahl vs Gustafson" height="460px" %}

{% include reel.html src="amdahl-speedup.mp4" caption="Video minh họa: Định luật Amdahl và trần tăng tốc 1/s" %}
