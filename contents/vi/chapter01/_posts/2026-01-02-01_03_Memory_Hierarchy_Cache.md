---
layout: post
title: "Phân cấp bộ nhớ: cache, bộ nhớ ảo, lưu trữ mảng"
chapter: '01'
order: 3
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Khoảng cách tốc độ CPU–RAM (Memory Wall) và cách tính cục bộ không gian/thời gian giải cứu hiệu năng."
---

Một nhân CPU hiện đại thực hiện phép cộng dấu phẩy động trong chưa đầy $0{,}3\text{ ns}$, nhưng một lần lấy dữ liệu từ DRAM mất tới $60\text{–}100\text{ ns}$ — tức CPU phải đứng chờ tương đương **200–300 phép tính bị bỏ phí**! Đây là **Bức tường Bộ nhớ (Memory Wall)**.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết:** Đặt các tầng bộ nhớ nhỏ nhưng cực nhanh (L1, L2, L3 cache) ngay sát nhân xử lý và khai thác hai loại **tính cục bộ (locality)**:

- **Cục bộ thời gian (Temporal locality):** Dữ liệu vừa dùng sẽ sớm được dùng lại (giữ lại trong cache/thanh ghi bằng kỹ thuật chia khối *blocking/tiling*).
- **Cục bộ không gian (Spatial locality):** Dữ liệu nằm cạnh ô vừa đọc sẽ sớm được đọc (phần cứng tự nạp cả dòng cache 64 byte — hãy truy cập stride-1!).

![Kim tự tháp phân cấp bộ nhớ: từ thanh ghi (dưới 1 ns) đến DRAM (~80 ns) và SSD]({{ site.baseurl }}/public/images/diagrams/svg/01_03_memory_hierarchy.svg)
*Kim tự tháp phân cấp bộ nhớ: từ thanh ghi (dưới 1 ns) đến DRAM (~80 ns) và SSD*

<div class="textbook-theorem" markdown="1">
**Thời gian truy cập bộ nhớ trung bình (AMAT).** Với độ trễ hit $t_{\text{hit}}$, tỷ lệ trượt $m$ và phạt trượt $t_{\text{miss}}$:
$$
\text{AMAT} = t_{\text{hit}} + m \cdot t_{\text{miss}}.
$$
Chỉ cần tỷ lệ trượt $m$ giảm từ $10\%$ xuống $1\%$ (với $t_{\text{hit}} = 1\text{ ns}, t_{\text{miss}} = 80\text{ ns}$), AMAT giảm từ $9\text{ ns}$ xuống $1{,}8\text{ ns}$ (nhanh gấp **5 lần**!).
</div>

## Kiểm chứng nhanh bằng số liệu

Nếu vòng lặp duyệt mảng `int` (4B) với bước nhảy `stride = 16` (64B), mỗi lần đọc nhảy sang một dòng cache mới ⇒ $m \approx 100\%$, lãng phí $15/16$ băng thông RAM.


### Minh họa tương tác từng bước

{% include interactive-frame.html path="interactives/chapter01/memory_hierarchy_walkthrough.html" title="Minh họa từng bước: Phân cấp Bộ nhớ & Cache Hit vs Miss" height="500px" %}

## Bài tập tự kiểm tra

1. Tính AMAT khi $t_{\text{hit}} = 2\text{ ns}$, $t_{\text{miss}} = 100\text{ ns}$ và tỷ lệ hit là $96\%$.
2. Giữa mảng cấu trúc (AoS: `struct {float x,y,z;} p[N]`) và cấu trúc mảng (SoA: `struct {float x[N],y[N],z[N];}`), cách nào tốt hơn khi chỉ cần duyệt mảng `x`?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. $m = 1 - 0{,}96 = 0{,}04 \implies \text{AMAT} = 2 + 0{,}04 \times 100 = 6\text{ ns}$.
2. **SoA** tốt hơn vì toàn bộ các giá trị `x[i]` nằm khít nhau trên cùng dòng cache mà không bị xen kẽ `y, z`.

</details>
