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

Một nghịch lý lớn nhất của điện toán hiện đại là: **CPU cực nhanh, nhưng phần lớn thời gian nó chỉ đang đứng chờ dữ liệu từ RAM**. Một nhân CPU 3,3 GHz thực hiện một phép cộng dấu phẩy động trong chưa đầy $0{,}3\text{ ns}$, nhưng một lần lấy dữ liệu từ thanh DRAM chính lại mất tới $60\text{–}100\text{ ns}$. Trong khoảng thời gian CPU đứng chờ một con số duy nhất đi từ RAM về, nó đã có thể thực hiện xong **200 đến 300 phép toán**!

Khoảng cách ngày càng doãng rộng giữa tốc độ tính toán của bộ xử lý và độ trễ/băng thông của bộ nhớ chính được gọi là **Bức tường Bộ nhớ (Memory Wall)**. Nếu không hiểu cách dữ liệu đi qua các tầng bộ nhớ, bạn có thể viết code chạy trên 16 nhân nhưng vẫn chậm hơn code tuần tự tối ưu cache chạy trên 1 nhân.

## Tháp Phân cấp Bộ nhớ: Đánh đổi giữa Tốc độ và Dung lượng

Vật lý bán dẫn đặt ra một đánh đổi không thể tránh khỏi: bộ nhớ càng nhanh (SRAM dùng 6 bóng bán dẫn/bit) thì càng đắt, tốn diện tích silicon và tiêu thụ nhiều điện; bộ nhớ càng lớn và rẻ (DRAM dùng 1 bóng bán dẫn + 1 tụ điện/bit) thì càng chậm.

Lời giải của kiến trúc máy tính là xếp nhiều tầng bộ nhớ theo dạng kim tự tháp ngay từ sát ALU ra ngoài RAM:

| Tầng bộ nhớ | Công nghệ | Dung lượng điển hình | Độ trễ (chu kỳ / thời gian) | Phạm vi sở hữu |
| :--- | :--- | :---: | :---: | :--- |
| **Thanh ghi (Registers)** | Flip-flop | ~1–4 KB | **1 chu kỳ** (~0,3 ns) | Riêng từng nhân / luồng |
| **L1 Cache** | SRAM | 32–64 KB | **~4 chu kỳ** (~1 ns) | Riêng từng nhân |
| **L2 Cache** | SRAM | 256 KB – 2 MB | **~12 chu kỳ** (~4 ns) | Riêng từng nhân |
| **L3 Cache (LLC)** | SRAM | 16 – 128 MB | **~40 chu kỳ** (~15 ns) | Dùng chung cả chip CPU |
| **Main RAM** | DDR5 / HBM | 16 GB – 1 TB | **~200 chu kỳ** (~70–100 ns) | Dùng chung cả máy |

![Kim tự tháp phân cấp bộ nhớ: từ thanh ghi (dưới 1 ns) đến DRAM (~80 ns) và SSD]({{ site.baseurl }}/public/images/diagrams/svg/01_03_memory_hierarchy.svg)
*Kim tự tháp phân cấp bộ nhớ: từ thanh ghi (dưới 1 ns) đến DRAM (~80 ns) và SSD*

## Đơn vị truyền dữ liệu thật sự: Cache Line 64 Byte

Một chi tiết phần cứng sống còn mà mọi lập trình viên song song phải ghi nhớ: **CPU không bao giờ kéo từng 1 byte hay 1 biến `float` (4 byte) lẻ từ RAM về Cache**. Thay vào đó, phần cứng luôn nạp trọn một khối liên tiếp gọi là **Cache Line** (thường có kích thước **64 byte** trên hầu hết CPU x86-64 và ARM64 hiện đại — tương đương 16 số `float` hoặc 8 số `double`).

Nhờ cơ chế nạp trọn 64 byte này, chương trình sẽ đạt hiệu năng vượt trội nếu khai thác tốt **hai nguyên lý cục bộ (Locality)**:

- **Cục bộ không gian (Spatial Locality):** Khi bạn vừa đọc `a[i]`, phần cứng đã nạp sẵn `a[i+1] ... a[i+15]` vào L1 Cache. Nếu vòng lặp duyệt liền kề từng bước một (**stride-1**), 15 lần truy cập kế tiếp đều là **Cache Hit** miễn phí! Ngược lại, nếu bạn nhảy cóc `stride = 16` (64 byte), mỗi lần đọc lại trượt cache một lần, lãng phí tới $15/16 = 93{,}75\%$ băng thông RAM.
- **Cục bộ thời gian (Temporal Locality):** Dữ liệu vừa được nạp vào L1/L2 Cache nên được tái sử dụng nhiều lần trước khi bị đẩy ra ngoài. Đây chính là bản chất của kỹ thuật **chia khối (Cache Blocking / Tiling)** khi nhân ma trận ở Chương 07–08.

<div class="textbook-theorem" markdown="1">
**Thời gian truy cập bộ nhớ trung bình (AMAT — Average Memory Access Time).** Với độ trễ trúng cache $t_{\text{hit}}$, tỷ lệ trượt $m \in [0, 1]$ và phạt trượt $t_{\text{miss}}$:
$$
\text{AMAT} = t_{\text{hit}} + m \cdot t_{\text{miss}}.
$$
Với $t_{\text{hit}} = 1\text{ ns}$ và $t_{\text{miss}} = 80\text{ ns}$: nếu tỷ lệ trượt $m = 10\%$ thì $\text{AMAT} = 9\text{ ns}$; nhưng chỉ cần tối ưu cấu trúc dữ liệu để $m$ giảm xuống $1\%$, AMAT tụt xuống $1{,}8\text{ ns}$ — **nhanh gấp 5 lần** mà chưa cần thêm một nhân CPU nào!
</div>

## Đối chứng thực tế: Duyệt Hàng vs Cột và AoS vs SoA

Trong C/C++ (lưu mảng 2 chiều theo **Row-Major** — các phần tử trên cùng một hàng nằm sát nhau trong RAM), chỉ cần đảo thứ tự hai vòng lặp `for` cũng tạo ra chênh lệch tốc độ **5 đến 10 lần**:

```cpp
// CHẬM (Column-major traversal): mỗi bước j nhảy cách N phần tử -> Cache Miss liên tục!
double sum_bad = 0.0;
for (int j = 0; j < N; ++j)
    for (int i = 0; i < N; ++i)
        sum_bad += A[i * N + j];

// NHANH (Row-major, stride-1): ăn trọn 8 số double trong mỗi 64B Cache Line + kích hoạt Prefetcher!
double sum_good = 0.0;
for (int i = 0; i < N; ++i)
    for (int j = 0; j < N; ++j)
        sum_good += A[i * N + j];
```

Tương tự, khi lưu $N$ hạt vật lý 3D hoặc điểm dữ liệu, cách tổ chức bộ nhớ **AoS (Array of Structures)** và **SoA (Structure of Arrays)** ảnh hưởng trực tiếp tới cả Cache lẫn vector hóa SIMD:

```cpp
// AoS: [x0, y0, z0, x1, y1, z1, ...] -> Khi chỉ cộng trục x, 2/3 dung lượng Cache Line bị lãng phí bởi y, z
struct ParticleAoS { float x, y, z; };
ParticleAoS p[N];

// SoA: [x0, x1, x2, ...] [y0, y1, y2, ...] -> 100% Cache Line chứa đúng mảng x, nạp thẳng vào thanh ghi AVX!
struct ParticlesSoA { float *x, *y, *z; };
```

## Bộ nhớ ảo (Virtual Memory) và TLB — Cạm bẫy bị bỏ quên

Mỗi tiến trình nhìn thấy một không gian **địa chỉ ảo** phẳng, liên tục; phần cứng MMU dịch địa chỉ ảo sang địa chỉ vật lý theo từng **trang (Page)** thường rộng 4 KB. Để không phải tra bảng trang (Page Table) trong RAM ở mỗi lệnh đọc, CPU dùng một bộ đệm dịch địa chỉ siêu nhanh gọi là **TLB (Translation Lookaside Buffer)**.

Nếu thuật toán nhảy ngẫu nhiên qua hàng triệu trang bộ nhớ (ví dụ duyệt đồ thị lớn hoặc ma trận khổng lồ theo cột), bạn không chỉ dính **Cache Miss** mà còn dính **TLB Miss** — buộc phần cứng phải đi bộ qua bảng trang 4 cấp trong RAM trước khi lấy được dữ liệu thật!

### Minh họa tương tác từng bước

{% include interactive-frame.html path="interactives/chapter01/memory_hierarchy_walkthrough.html" title="Minh họa từng bước: Phân cấp Bộ nhớ & Cache Hit vs Miss" height="500px" %}


{% include interactive-frame.html path="interactives/chapter01/cpu_viz_aos_soa.html" title="Mô phỏng CPU Viz: AoS vs SoA trên 4 nhân & Cache Line 64B" description="Chuyển đổi giữa AoS và SoA để theo dõi từng lần L1 Miss (+60 ns), băng thông RAM tiêu tốn và mã C++ đồng bộ theo từng bước." height="600px" %}

## Bài tập tự kiểm tra

1. *(Tính AMAT 1 tầng)* Tính $\text{AMAT}$ khi $t_{\text{hit}} = 2\text{ ns}$, $t_{\text{miss}} = 100\text{ ns}$ và tỷ lệ trúng cache (hit rate) là $96\%$. Nếu muốn $\text{AMAT} \le 3\text{ ns}$, tỷ lệ trúng cache tối thiểu phải đạt bao nhiêu phần trăm?
2. *(Tính AMAT 2 tầng)* Một CPU có L1 hit = $1\text{ ns}$ (miss rate $8\%$), L2 hit = $8\text{ ns}$ (local miss rate $25\%$), và RAM penalty = $80\text{ ns}$. Tính $\text{AMAT} = t_{L1} + m_{L1}(t_{L2} + m_{L2} \cdot t_{\text{RAM}})$.
3. *(Phân tích Cache Line)* Một mảng `double` (8 byte/phần tử) được duyệt với bước nhảy `stride = 4`. Mỗi Cache Line 64 byte được tận dụng bao nhiêu phần trăm dữ liệu hữu ích?
4. *(Thiết kế cấu trúc dữ liệu)* Giữa **AoS** và **SoA**, khi nào SoA vượt trội rõ rệt (đặc biệt trên CPU SIMD và GPU), và có trường hợp nào AoS lại thuận lợi hơn không?

<details markdown="1">
<summary><strong>Gợi ý hướng giải chi tiết</strong></summary>

1. Với hit rate $96\% \implies m = 0{,}04$: $\text{AMAT} = 2 + 0{,}04 \times 100 = 6\text{ ns}$. Để $\text{AMAT} \le 3\text{ ns}$: $2 + 100m \le 3 \implies m \le 0{,}01$, tức hit rate phải đạt tối thiểu **$99\%$**.
2. $\text{AMAT} = 1 + 0{,}08 \times (8 + 0{,}25 \times 80) = 1 + 0{,}08 \times 28 = 3{,}24\text{ ns}$.
3. Một Cache Line 64 byte chứa $64 / 8 = 8$ phần tử `double`. Với `stride = 4`, ta chỉ đọc 2 phần tử (`index 0` và `index 4`) trong mỗi dòng 8 phần tử ⇒ chỉ tận dụng $2/8 = 25\%$ băng thông bộ nhớ (lãng phí $75\%$).
4. **SoA** vượt trội khi vòng lặp chỉ thao tác trên một tập con thuộc tính (vd: cập nhật vị trí `x += vx * dt`) và giúp nạp liên tiếp 8–16 phần tử thẳng vào thanh ghi SIMD / coalesced GPU memory. Ngược lại, **AoS** có thể tiện hơn khi mỗi lần truy cập ngẫu nhiên một phần tử duy nhất (vd: tra cứu bản ghi khách hàng theo ID) bạn luôn cần đọc đồng thời *tất cả* các trường của phần tử đó trong đúng 1 Cache Line.

</details>
