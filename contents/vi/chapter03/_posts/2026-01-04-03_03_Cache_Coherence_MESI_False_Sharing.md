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

## Giao thức đồng bộ Cache (MESI): Giữ góc nhìn bộ nhớ nhất quán

Trên CPU đa nhân, mỗi nhân đều có L1/L2 Cache riêng. Nếu Core 0 sửa biến `x` trong L1 của mình thành `42` trong khi Core 1 vẫn giữ bản sao cũ `x = 0` trong L1 của nó, chương trình sẽ sai hoàn toàn! Để giải quyết, phần cứng chạy **giao thức đồng bộ bộ nhớ đệm (Cache Coherence)** — điển hình là **MESI** — ở đơn vị **Cache Line 64 byte**:

- **M (Modified)**: Chỉ duy nhất nhân này giữ bản sao và đã sửa (khác RAM); phải ghi trả (write-back) hoặc chuyển thẳng khi nhân khác hỏi.
- **E (Exclusive)**: Chỉ duy nhất nhân này giữ bản sao, giống RAM; có thể sửa trực tiếp lên **M** mà không cần báo bus.
- **S (Shared)**: Nhiều nhân cùng giữ bản sao chỉ đọc; trước khi ghi, nhân muốn ghi phải phát gói **RFO (Request For Ownership / Invalidate)** hủy bản sao của tất cả nhân khác!
- **I (Invalid)**: Dữ liệu đã lỗi thời, lần đọc/ghi kế tiếp chắc chắn bị **Coherence Miss** (~40–60 ns!).

![Giao thức MESI (4 trạng thái) và hiện tượng False Sharing trên dòng cache 64 byte]({{ site.baseurl }}/public/images/diagrams/svg/03_03_mesi_false_sharing.svg)

## False Sharing: Sát thủ hiệu năng vô hình

**False Sharing** xảy ra khi hai luồng trên hai nhân khác nhau ghi vào **hai biến hoàn toàn độc lập về mặt logic** (không hề có Data Race!), nhưng hai biến đó lại vô tình nằm chung trong **cùng một Cache Line 64 byte**. Vì phần cứng chỉ theo dõi MESI theo từng 64 byte, mỗi lần ghi của Core 0 lập tức hủy (`M → I`) Cache Line của Core 1 và ngược lại — tạo ra cơn bão **MESI ping-pong** khiến 4 nhân chạy chậm hơn cả 1 nhân!

{% include interactive-frame.html path="interactives/chapter03/cpu_viz_false_sharing.html" title="Mô phỏng CPU Viz: False Sharing & Xung đột MESI (Packed vs alignas(64))" description="Quan sát 4 nhân CPU giành giật cùng một Cache Line 0x1000 qua các gói RFO/Invalidate (+45 ns) so với khi tách đệm alignas(64) (+2 ns L1 hit)." height="600px" %}

{% include interactive-frame.html path="interactives/chapter03/false_sharing.html" title="Mô phỏng tương tác: False Sharing & giao thức MESI" height="430px" %}

{% include reel.html src="false-sharing.mp4" caption="Video minh họa: False Sharing trên Cache Line 64B và cách tách bằng alignas(64)" %}

### Hai cách triệt tiêu False Sharing chuẩn công nghiệp

```cpp
// CÁCH 1 (Tốt nhất): Cộng vào biến cục bộ (Stack / Register) rồi ghi 1 lần duy nhất
double local_sum = 0.0;
for (int i = start; i < end; ++i) local_sum += data[i];
partial[tid] = local_sum; // Chỉ ghi đúng 1 lần -> 0 ping-pong!

// CÁCH 2: Nếu bắt buộc cập nhật liên tục, tách bằng alignas(64) (C++17: hardware_destructive_interference_size)
struct alignas(64) PaddedCounter {
    long long count = 0;
};
PaddedCounter counters[NUM_THREADS];
```

## Bài tập

1. **Nhận diện False Sharing**: Một mảng `int hits[8]` (32 byte) được 8 luồng cập nhật liên tục `hits[tid]++` trong vòng lặp $10^8$ bước. Có bao nhiêu Cache Line được dùng, và tốc độ so với 1 luồng sẽ ra sao?
   <details><summary>Lời giải gợi ý</summary>
   Cả 8 phần tử nằm gọn trong **1 Cache Line 64B duy nhất** → 8 nhân liên tục gửi RFO hủy nhau, chạy chậm hơn bản 1 luồng từ **5–15×**!
   </details>

2. **Chuyển đổi trạng thái MESI**: Core 0 đọc `x` (không ai có) → Core 1 đọc `x` → Core 1 ghi `x = 5`. Liệt kê trạng thái MESI của dòng chứa `x` trên Core 0 và Core 1 sau từng bước.
   <details><summary>Lời giải gợi ý</summary>
   Bước 1: Core 0 = **E**, Core 1 = **I**. Bước 2: Core 0 = **S**, Core 1 = **S**. Bước 3: Core 1 gửi Invalidate → Core 0 = **I**, Core 1 = **M**.
   </details>
