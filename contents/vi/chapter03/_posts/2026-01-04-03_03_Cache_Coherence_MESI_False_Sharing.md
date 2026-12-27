---
layout: post
title: "Cache coherence, giao thức MESI, false sharing"
chapter: '03'
order: 3
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Kẻ sát nhân hiệu năng thầm lặng: hai luồng ghi hai biến hoàn toàn khác nhau vẫn đánh nhau trên cùng dòng cache 64 byte."
---

Bạn cấp phát mảng `long count[4]` cho 4 luồng: luồng `tid` chỉ đụng vào `count[tid]` — hoàn toàn không có race condition! Ấy vậy mà chạy 4 luồng lại **chậm hơn 1 luồng tới 4–8 lần**! **Vấn đề:** phần cứng giữ nhất quán cache theo từng **dòng cache 64 byte**, không theo từng biến. Cả 4 phần tử `count[0..3]` (32 byte) nằm chung 1 dòng cache! Mỗi lần Core 0 ghi `count[0]`, giao thức **MESI** buộc phải vô hiệu hóa (Invalidate) dòng cache của Core 1, 2, 3, tạo ra cơn bão bắn qua lại dòng cache gọi là **False Sharing**.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết:** Tách biệt dữ liệu ghi của từng luồng khỏi cùng một dòng cache bằng một trong hai cách:

1. **Biến cục bộ trên Stack (tốt nhất):** Cộng dồn vào biến `long local = 0;` (nằm trên thanh ghi!) suốt vòng lặp, cuối cùng mới ghi 1 lần duy nhất ra mảng chung.
2. **Căn lề 64 byte (`alignas(64)`):** Nếu bắt buộc dùng mảng chung, đệm mỗi phần tử đủ 64 byte để mỗi luồng sở hữu trọn 1 dòng cache độc quyền (trạng thái `M`).

![Giao thức MESI (4 trạng thái) và hiện tượng False Sharing trên dòng cache 64 byte]({{ site.baseurl }}/public/images/diagrams/svg/03_03_mesi_false_sharing.svg)
*Giao thức MESI (4 trạng thái) và hiện tượng False Sharing trên dòng cache 64 byte*

<div class="textbook-definition" markdown="1">
**Giao thức MESI.** Mỗi dòng cache ở một trong 4 trạng thái: **M** (*Modified*: bẩn, độc quyền), **E** (*Exclusive*: sạch, độc quyền), **S** (*Shared*: sạch, nhiều nhân cùng đọc), **I** (*Invalid*: không hợp lệ). Muốn ghi, nhân bắt buộc phải đưa dòng về trạng thái **M** bằng cách gửi tín hiệu vô hiệu hóa tới mọi nhân khác.
</div>

```cpp
// SỬA FALSE SHARING: căn lề 64 byte (hoặc tốt hơn: dùng biến cục bộ!)
struct alignas(64) PaddedCounter {
    long value = 0;
};
PaddedCounter counts[8]; // Mỗi luồng nằm riêng trên 1 dòng cache 64B!
```

## Kiểm chứng nhanh bằng số liệu

Đếm $2 \times 10^8$ bước trên 4 nhân: mảng `long c[4]` (False Sharing) mất $\approx 950\text{ ms}$; đổi sang `alignas(64)` hoặc biến cục bộ `local` giảm còn $\approx 55\text{ ms}$ (**nhanh hơn 17 lần** chỉ bằng 1 dòng khai báo!).


{% include interactive-frame.html path="interactives/chapter03/cpu_viz_false_sharing.html" title="Mô phỏng CPU Viz: False Sharing & Xung đột MESI (Packed vs alignas(64))" description="Quan sát 4 nhân CPU giành giật cùng một Cache Line 0x1000 qua các gói RFO/Invalidate (+45 ns) so với khi tách đệm alignas(64) (+2 ns L1 hit)." height="600px" %}

## Bài tập tự kiểm tra

1. Nếu hai luồng chỉ **đọc** (không ghi) hai biến nằm trên cùng một dòng cache 64 byte, có xảy ra False Sharing không?
2. Tại sao dùng `std::atomic<long> c[4]` không hề khắc phục được False Sharing?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. **Không!** Cả hai cache đều giữ dòng đó ở trạng thái **S (Shared)** vĩnh viễn mà không cần vô hiệu hóa nhau.
2. `std::atomic` chỉ đảm bảo tính nguyên tử, 4 biến vẫn nằm chung 1 dòng cache 64B nên vẫn ping-pong MESI như cũ.

</details>

{% include interactive-frame.html path="interactives/chapter03/false_sharing.html" title="Mô phỏng tương tác: False Sharing & giao thức MESI" height="430px" %}

{% include reel.html src="false-sharing.mp4" caption="Video minh họa: False Sharing trên Cache Line 64B và cách tách bằng alignas(64)" %}
