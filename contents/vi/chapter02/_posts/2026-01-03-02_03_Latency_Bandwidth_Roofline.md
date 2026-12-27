---
layout: post
title: "Độ trễ, băng thông, mô hình Roofline"
chapter: '02'
order: 3
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Biết ngay một kernel đang bị nghẽn tính toán hay nghẽn băng thông RAM chỉ bằng một phép chia."
---

Khi tối ưu một chương trình tính toán khoa học, lập trình viên rất hay tốn cả tuần tối ưu câu lệnh toán học (SIMD, FMA) nhưng tốc độ **không nhích lên 1% nào**. **Vấn đề:** họ đang tối ưu CPU trong khi CPU thực ra đang ngồi chơi chờ băng thông RAM!

## Ý tưởng cốt lõi của lời giải

**Ý tưởng của Mô hình Roofline (2009):** Đo **Cường độ tính toán (Arithmetic Intensity)** $I$ — số phép tính FLOP thực hiện trên mỗi byte dữ liệu phải kéo từ RAM. So sánh $I$ với **điểm gãy (Ridge Point)** $I^* = \pi_{\text{peak}} / \beta_{\text{mem}}$ của phần cứng:

- Nếu $I < I^*$: bài toán **Memory-Bound** → đừng tối ưu toán nữa, hãy tối ưu truy cập bộ nhớ, nén kiểu dữ liệu (FP16) hoặc chia ô (tiling) để tăng $I$!
- Nếu $I > I^*$: bài toán **Compute-Bound** → hãy dùng SIMD, FMA, Tensor Cores!

![Mô hình Roofline: Vùng Memory-Bound (nghiêng) và vùng Compute-Bound (nằm ngang)]({{ site.baseurl }}/public/images/diagrams/svg/02_03_roofline_model.svg)
*Mô hình Roofline: Vùng Memory-Bound (nghiêng) và vùng Compute-Bound (nằm ngang)*

<div class="textbook-theorem" markdown="1">
**Trần hiệu năng Roofline.** Với đỉnh tính toán $\pi_{\text{peak}}$ (FLOP/s), băng thông bộ nhớ $\beta_{\text{mem}}$ (Byte/s) và cường độ tính toán $I$ (FLOP/Byte):
$$
P_{\text{max}}(I) = \min\!\left(\pi_{\text{peak}},\; \beta_{\text{mem}} \cdot I\right), \qquad I^* = \frac{\pi_{\text{peak}}}{\beta_{\text{mem}}}.
$$
</div>

## Kiểm chứng nhanh bằng số liệu

Xét GPU có $\pi_{\text{peak}} = 20\text{ TFLOP/s}$ và $\beta_{\text{mem}} = 1\text{ TB/s}$ ⇒ $I^* = 20\text{ FLOP/Byte}$.
- Phép cộng vector `y[i] = a*x[i] + y[i]` (FP32): 2 FLOP trên 12 Byte (đọc `x`, đọc `y`, ghi `y`) ⇒ $I = 1/6 \approx 0{,}17 \ll 20$ → **Memory-Bound cực nặng**, trần tối đa chỉ $167\text{ GFLOP/s}$ (< $1\%$ đỉnh GPU!).
- Nhân ma trận $N \times N$ ($2N^3$ FLOP, $12N^2$ Byte): $I = N/6$. Với $N = 1024$, $I \approx 170 \gg 20$ → **Compute-Bound** (nếu biết dùng tiling!).

## Bài tập tự kiểm tra

1. Một CPU có $\pi_{\text{peak}} = 400\text{ GFLOP/s}$ và $\beta_{\text{mem}} = 50\text{ GB/s}$. Tính điểm gãy $I^*$ và trần hiệu năng cho phép tích vô hướng FP64 (`dot(x, y)`).
2. Kỹ thuật *operator fusion* (gộp nhiều phép toán theo phần tử thành 1 kernel) làm thay đổi $I$ theo chiều nào?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. $I^* = 400/50 = 8\text{ FLOP/Byte}$. Tích vô hướng FP64: 2 FLOP / 16 Byte = $0{,}125\text{ FLOP/Byte} < 8 \implies P_{\text{max}} = 50 \times 0{,}125 = 6{,}25\text{ GFLOP/s}$.
2. Fusion giữ dữ liệu trung gian trong thanh ghi thay vì ghi ra rồi đọc lại từ DRAM, nên giảm số Byte truyền và **tăng $I$**.

</details>

{% include interactive-frame.html path="interactives/chapter02/roofline_model.html" title="Mô phỏng tương tác: Mô hình Roofline" height="440px" %}
