---
layout: post
title: "Lập trình song song và các nền tảng"
chapter: '00'
order: 1
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Vấn đề giới hạn đơn nhân và tư duy phân rã bài toán lên CPU đa nhân, GPU và cụm máy."
---

## Bức tranh toàn cảnh các nền tảng lập trình song song

Một chương trình tuần tự truyền thống chỉ sử dụng **1 nhân CPU duy nhất**, để trống 75–99% năng lực phần cứng của máy tính hiện đại (laptop 8–16 nhân, máy chủ 64–192 nhân, hay GPU với hàng nghìn đơn vị tính toán). Tuy nhiên, không có một công cụ song song nào "giải quyết mọi bài toán": chọn đúng nền tảng phụ thuộc trực tiếp vào **kiến trúc bộ nhớ** và **quy mô dữ liệu**.

![Thực thi tuần tự trên 1 nhân so với chia việc song song trên 4 nhân]({{ site.baseurl }}/public/images/diagrams/svg/00_01_serial_vs_parallel.svg)

| Nền tảng / API | Phần cứng đích | Mô hình bộ nhớ | Quy mô điển hình | Điểm mạnh & bài toán tiêu biểu |
|---|---|---|---|---|
| **`std::thread` / Pthreads** | CPU đa nhân (1 máy) | Bộ nhớ chia sẻ (Shared RAM) | 2–128 luồng | Kiểm soát chi tiết khóa, hàng đợi, server mạng, hệ thống thời gian thực |
| **OpenMP** | CPU đa nhân + SIMD | Bộ nhớ chia sẻ + Vector lanes | 2–256 luồng | Song song hóa vòng lặp khoa học chỉ với vài chỉ thị `#pragma omp` |
| **CUDA C++ / Triton** | GPU (NVIDIA / AMD HIP) | VRAM tốc độ cao + Shared Mem | $10^4$–$10^7$ luồng | Nhân ma trận, Deep Learning, xử lý ảnh, mô phỏng hạt/lưới dày đặc |
| **MPI (OpenMPI / MPICH)** | Cụm máy chủ / Siêu máy tính | Bộ nhớ phân tán (Message Passing) | 2–$10^5$ tiến trình | Mô phỏng khí hậu, CFD, huấn luyện phân tán nhiều nút (kết hợp NCCL) |

## Con đường tư duy khi song song hóa một bài toán (PCAM)

Trước khi viết một dòng mã song song nào, kỹ sư hiệu năng luôn đi qua 4 bước thiết kế cổ điển của Ian Foster (**PCAM**):

1. **Partitioning (Phân rã)**: Chia bài toán thành các đơn vị nhỏ nhất có thể — phân rã theo **dữ liệu (Domain Decomposition)** như cắt ảnh thành các dải hàng, hoặc theo **tác vụ (Functional Decomposition)** như các tầng pipeline.
2. **Communication (Giao tiếp)**: Xác định dữ liệu nào cần trao đổi giữa các đơn vị (ví dụ các ô biên *halo* trong bài toán lọc ảnh hay tổng cục bộ trong bài toán Reduction). Giao tiếp càng ít và càng cục bộ thì tốc độ càng cao.
3. **Agglomeration (Gom nhóm)**: Gộp các tác vụ quá nhỏ lại thành khối đủ lớn (coarse-graining) để chi phí tạo luồng, đồng bộ hóa và truyền thông không lấn át thời gian tính toán thật.
4. **Mapping (Ánh xạ)**: Gán các khối việc lên nhân CPU, SM GPU hoặc nút cụm sao cho cân bằng tải (load balancing) và giữ dữ liệu nằm gần bộ nhớ cục bộ nhất.

## Ba thước đo nền tảng bạn sẽ dùng xuyên suốt khóa học

- **Thời gian thực thi tường ($T_p$)**: Thời gian thực (wall-clock time) chạy trên $p$ đơn vị xử lý. Luôn so sánh với bản tuần tự tối ưu nhất $T_1$ (không so với bản tuần tự viết cẩu thả!).
- **Độ tăng tốc (Speedup)**: $S(p) = \dfrac{T_1}{T_p}$. Lý tưởng $S(p) = p$, nhưng thực tế luôn bị giảm do phần tuần tự, đồng bộ hóa và nghẽn băng thông bộ nhớ.
- **Hiệu suất (Efficiency)**: $E(p) = \dfrac{S(p)}{p} \in (0, 1]$. Nếu chạy 8 nhân chỉ nhanh hơn 4×, hiệu suất là $E(8) = 50\%$ — dấu hiệu rõ ràng cần kiểm tra nút cổ chai.

## Những cạm bẫy người mới hay mắc

- **Song song hóa bài toán quá nhỏ**: Khởi tạo thread pool hoặc đẩy mảng 1,000 phần tử lên GPU qua PCIe tốn hàng chục micro-giây, chậm hơn hàng trăm lần so với chạy 1 nhân CPU.
- **Bỏ qua tính đúng đắn (Determinism)**: Hai luồng cùng cộng vào một biến toàn cục `sum += a[i]` mà không đồng bộ sẽ tạo ra **Data Race** — chạy mỗi lần ra một kết quả khác nhau.

## Bài tập

1. **Chọn nền tảng phù hợp**: Với từng bài toán sau, hãy chọn nền tảng phù hợp nhất (`OpenMP`, `CUDA`, `MPI`, hoặc `std::thread`) và giải thích ngắn gọn: (a) Xử lý đồng thời 5,000 kết nối WebSocket trên 1 máy chủ; (b) Nhân hai ma trận dày $8192 \times 8192$; (c) Mô phỏng thời tiết trên cụm 64 máy chủ, mỗi máy 256 GB RAM.
   <details><summary>Lời giải gợi ý</summary>
   (a) `std::thread` / event loop bất đồng bộ (I/O-bound, quản lý kết nối); (b) `CUDA` (tính toán dày đặc, cực hợp GPU Tensor Cores); (c) `MPI` (+ OpenMP/CUDA trong mỗi nút) vì dữ liệu vượt quá RAM của 1 máy đơn lẻ.
   </details>

2. **Tính Speedup và Efficiency**: Bản tuần tự tối ưu chạy mất $T_1 = 24.0\text{ s}$. Khi chạy trên $p = 8$ nhân CPU, thời gian giảm xuống $T_8 = 4.0\text{ s}$. Tính $S(8)$ và $E(8)$.
   <details><summary>Lời giải gợi ý</summary>
   $S(8) = 24.0 / 4.0 = 6.0\times$; $E(8) = 6.0 / 8 = 0.75$ ($75\%$).
   </details>

3. **Nhận diện Data Race**: Đoạn mã giả `parallel_for i = 0..N-1: total = total + A[i]` có an toàn không? Nêu 2 cách khắc phục mà không làm mất tính song song.
   <details><summary>Lời giải gợi ý</summary>
   Không an toàn (Data Race trên `total`). Cách khắc phục: (1) Mỗi luồng cộng vào biến cục bộ `local_sum` rồi gộp một lần cuối (`reduction(+:total)`); (2) Dùng cây rút gọn song song (Parallel Reduction).
   </details>
