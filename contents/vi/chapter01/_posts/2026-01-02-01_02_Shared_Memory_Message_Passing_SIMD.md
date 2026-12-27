---
layout: post
title: "Bộ nhớ chia sẻ, truyền thông điệp, SIMD"
chapter: '01'
order: 2
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Phân loại Flynn và cách chọn đúng kiến trúc giao tiếp dữ liệu giữa các đơn vị xử lý."
---

Khi có nhiều đơn vị tính toán cùng làm việc, câu hỏi sống còn là: **chúng trao đổi dữ liệu với nhau bằng cách nào?** Nếu không phân biệt rạch ròi ba mô hình phần cứng, lập trình viên rất dễ áp sai công cụ (như dùng mutex trên cụm máy phân tán hay dùng nhánh `if/else` chằng chịt trong SIMD).

## Ý tưởng cốt lõi của lời giải

**Ý tưởng phân loại (Flynn, 1966) & 3 mô hình giao tiếp:**

- **SIMD (Single Instruction, Multiple Data):** 1 bộ điều khiển phát 1 lệnh cho 8–16 làn dữ liệu cùng lúc (AVX2/AVX-512) hoặc 32 luồng trên GPU (SIMT). Cực tiết kiệm bóng bán dẫn, nhưng ghét rẽ nhánh không đều.
- **Bộ nhớ chia sẻ (Shared Memory – MIMD):** Mọi nhân thấy chung một không gian địa chỉ RAM. Giao tiếp ngầm qua đọc/ghi biến chung, dễ viết nhưng dễ dính race condition và false sharing.
- **Truyền thông điệp (Message Passing – MIMD):** Mỗi nút có RAM riêng, trao đổi tường minh qua `Send`/`Recv` mạng. Khó viết hơn nhưng mở rộng tới hàng chục nghìn nút.

![Ba kiến trúc song song nền tảng: Bộ nhớ chia sẻ, Truyền thông điệp và SIMD]({{ site.baseurl }}/public/images/diagrams/svg/01_02_flynn_architectures.svg)
*Ba kiến trúc song song nền tảng: Bộ nhớ chia sẻ, Truyền thông điệp và SIMD*

<div class="textbook-definition" markdown="1">
**Phân loại Flynn.** Bốn lớp theo số luồng lệnh (IS) và luồng dữ liệu (DS): **SISD** (tuần tự), **SIMD** (vector/GPU), **MISD** (hiếm, dự phòng lỗi), và **MIMD** (CPU đa nhân & cụm máy tính).
</div>

## Kiểm chứng nhanh bằng số liệu

Một siêu máy tính hiện đại là **hệ lai 3 tầng**: giữa các nút dùng **MPI** (Message Passing), trong mỗi nút dùng **OpenMP** (Shared Memory) + **AVX-512 / CUDA** (SIMD/SIMT).

## Bài tập tự kiểm tra

1. Vì sao kiến trúc bộ nhớ chia sẻ khó mở rộng lên 10.000 nhân CPU?
2. Tại sao câu lệnh `if (a[i] > 0) ... else ...` lại làm giảm hiệu quả của SIMD?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Giao thức giữ nhất quán cache (coherence) và băng thông bus/interconnect tắc nghẽn nghiêm trọng khi số nhân quá lớn.
2. Trong SIMD, tất cả làn đều phải chạy tuần tự nhánh `if` (tắt mặt nạ làn sai) rồi lại chạy nhánh `else` (tắt mặt nạ làn đúng).

</details>
