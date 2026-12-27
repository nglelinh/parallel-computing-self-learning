---
layout: post
title: "Mô hình lập trình: SPMD, song song dữ liệu, song song tác vụ"
chapter: '01'
order: 4
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Cách tổ chức mã nguồn sạch sẽ qua SPMD và phân biệt khi nào nên chọn song song dữ liệu hay tác vụ."
---

Giả sử bạn cần viết một chương trình chạy trên siêu máy tính có **10.000 nhân CPU** hoặc một chiếc GPU có **100.000 luồng**. Chắc chắn không ai đi viết 10.000 file mã nguồn riêng biệt cho từng nhân! Ngược lại, nếu mọi nhân chạy y hệt cùng một đoạn code trên cùng một dữ liệu thì chúng chỉ lặp lại đúng một phép tính 10.000 lần — vô nghĩa.

Làm thế nào để lập trình viên **chỉ viết 1 file mã nguồn duy nhất**, nhưng khi chạy lên, hàng nghìn nhân lại tự động đảm nhận các phần việc khác nhau, phối hợp nhịp nhàng cho cả những bài toán mảng đều tăm tắp lẫn những bài toán cây/đồ thị bất quy tắc?

## Mô hình SPMD (Single Program, Multiple Data)

Câu trả lời thống trị toàn bộ ngành tính toán song song suốt hơn 30 năm qua là **SPMD** — *Một chương trình duy nhất, Nhiều luồng dữ liệu khác nhau*.

<div class="textbook-definition" markdown="1">
**SPMD (Single Program, Multiple Data).** Mọi luồng (thread) hoặc tiến trình (process) đều thực thi **cùng một tệp mã thực thi**, nhưng ngay khi khởi chạy, mỗi đơn vị sẽ hỏi hệ thống hai con số: *"Tôi là ai?"* (`tid` / `rank` / `threadIdx`) và *"Có tổng cộng bao nhiêu người làm chung?"* (`num_threads` / `world_size`). Dựa vào hai chỉ số này, mỗi đơn vị tự tính ra miền dữ liệu `[start, end)` của riêng mình hoặc rẽ nhánh vào vai trò riêng (ví dụ `rank == 0` tổng hợp kết quả).
</div>

Điểm tuyệt vời là **cả 3 công nghệ trụ cột** của khóa học này đều dùng SPMD — chỉ khác tên hàm lấy định danh:

| Công nghệ | Đơn vị thực thi | Lấy định danh ("Tôi là ai?") | Lấy tổng số đơn vị |
| :--- | :--- | :--- | :--- |
| **OpenMP** (Shared Memory) | Thread | `omp_get_thread_num()` | `omp_get_num_threads()` |
| **CUDA** (GPU) | Thread | `blockIdx.x * blockDim.x + threadIdx.x` | `gridDim.x * blockDim.x` |
| **MPI** (Distributed Cluster) | Process | `MPI_Comm_rank(comm, &rank)` | `MPI_Comm_size(comm, &size)` |

Hãy xem cùng một bài toán cộng hai vector $C[i] = A[i] + B[i]$ dài $N$ phần tử được viết theo phong cách SPMD tường minh (chia khối liên tiếp):

```cpp
// Minh họa tư duy SPMD tường minh (chạy đồng thời trên P luồng)
int tid = omp_get_thread_num();      // 0, 1, ..., P-1
int P   = omp_get_num_threads();

int chunk = (N + P - 1) / P;         // Làm tròn lên để không bỏ sót phần dư
int start = tid * chunk;
int end   = std::min(N, start + chunk);

for (int i = start; i < end; ++i) {
    C[i] = A[i] + B[i];              // Mỗi luồng chỉ ghi vào lát [start, end) của riêng mình
}
```

Nhờ chia lát liên tiếp (`block partitioning`), mỗi luồng làm việc trên một vùng RAM liền mạch, đạt tối đa **Spatial Locality** và không tranh chấp dòng cache với luồng bên cạnh!

## Hai chiến lược phân rã trên nền SPMD: Dữ liệu vs Tác vụ

Khi đã có khung SPMD, bước thiết kế quan trọng nhất là chọn cách **chia nhỏ bài toán (Decomposition)**. Có hai mô hình kinh điển:

![So sánh Song song Dữ liệu (Data Parallelism) và Song song Tác vụ (Task Parallelism)]({{ site.baseurl }}/public/images/diagrams/svg/01_04_data_vs_task_parallel.svg)
*So sánh Song song Dữ liệu (Data Parallelism) và Song song Tác vụ (Task Parallelism)*

### 1. Song song Dữ liệu (Data Parallelism)
Ta giữ **cùng một phép toán** nhưng chia nhỏ **tập dữ liệu lớn** (mảng, ảnh, ma trận, lưới 3D) cho các nhân xử lý đồng thời.
- **Ví dụ:** Nhân ma trận, lọc ảnh Gaussian, cập nhật trọng số mạng nơ-ron, cộng vector.
- **Ưu điểm:** Dễ mở rộng tới hàng nghìn nhân GPU; rất thân thiện với vector hóa SIMD và Cache.
- **Trong OpenMP:** Chỉ cần một dòng chỉ thị `#pragma omp parallel for` là trình biên dịch tự sinh đoạn chia `[start, end)` ở trên.

### 2. Song song Tác vụ (Task Parallelism)
Thay vì chia đều một mảng cố định, ta phân rã chương trình thành các **tác vụ (tasks) độc lập hoặc có đồ thị phụ thuộc (DAG)** — các tác vụ có thể làm công việc khác nhau, độ dài thời gian rất chênh lệch, hoặc sinh thêm tác vụ con động lúc chạy.
- **Ví dụ:** Quicksort đệ quy (hai nhánh trái/phải có kích thước rất lệch nhau), duyệt cây/đồ thị, đường ống xử lý video (*Đọc file → Giải mã → Lọc màu → Ghi đĩa*).
- **Cơ chế thực thi:** Một **Thread Pool** kết hợp hàng đợi **Work-Stealing** — nhân nào làm xong tác vụ sớm sẽ tự động "trộm" tác vụ từ hàng đợi của nhân đang bận để tránh tình trạng 1 nhân gánh hết trong khi 15 nhân ngồi chơi.

```cpp
// Song song Tác vụ trong OpenMP cho Quicksort đệ quy
void parallel_quicksort(int* a, int lo, int hi) {
    if (hi - lo < 4096) {            // Ngưỡng cắt (cutoff): mảng nhỏ chạy tuần tự tránh overhead tạo task!
        std::sort(a + lo, a + hi + 1);
        return;
    }
    int p = partition(a, lo, hi);
    #pragma omp task shared(a)
    parallel_quicksort(a, lo, p - 1);
    #pragma omp task shared(a)
    parallel_quicksort(a, p + 1, hi);
    #pragma omp taskwait             // Đợi cả 2 nhánh con hoàn tất
}
```

## Khi nào chọn mô hình nào? (Bảng quyết định nhanh)

| Tiêu chí bài toán | Chọn Song song Dữ liệu | Chọn Song song Tác vụ |
| :--- | :--- | :--- |
| **Cấu trúc dữ liệu** | Mảng, ma trận, ảnh, tensor đều | Cây, đồ thị, đệ quy chia để trị, pipeline |
| **Khối lượng mỗi phần** | Tương đối đều và biết trước | Không đều, phụ thuộc dữ liệu đầu vào |
| **Phần cứng tối ưu** | CPU đa nhân + SIMD + **GPU** | **CPU đa nhân** (Thread Pool / Work-Stealing) |
| **Rủi ro chính** | Mất cân bằng tải nếu mỗi ô tốn công khác nhau (vd: tập Mandelbrot) | Overhead tạo quá nhiều task nhỏ nếu thiếu ngưỡng cắt (*cutoff*) |

## Cạm bẫy thường gặp

1. **Quên ngưỡng cắt (Cutoff) trong Task Parallelism:** Nếu bạn sinh `#pragma omp task` tới tận mảng kích thước 1 phần tử, chi phí quản lý hàng đợi tác vụ sẽ lớn gấp hàng chục lần bản thân phép so sánh `a[i] < pivot`, khiến bản song song chậm hơn bản tuần tự!
2. **Nhầm lẫn SPMD với SIMD:** Trong **SIMD**, phần cứng ép các làn ALU chạy đồng bộ tuyệt đối từng nhịp (không thể rẽ nhánh tự do). Trong **SPMD** (trên CPU MIMD), mỗi luồng dùng cùng 1 file code nhưng có Program Counter riêng nên hoàn toàn có thể đi vào các nhánh `if/else` khác nhau ở các thời điểm khác nhau.

## Bài tập tự kiểm tra

1. *(Tính toán chia lát SPMD)* Cho mảng dài $N = 103$ phần tử chia cho $P = 8$ luồng bằng công thức `chunk = (N + P - 1) / P`. Hãy tính khoảng `[start, end)` cho luồng `tid = 0`, `tid = 6` và `tid = 7`. Luồng nào nhận ít phần tử nhất?
2. *(Phân loại mô hình)* Với từng bài toán sau, nên chọn **Data Parallelism**, **Task Parallelism**, hay **kết hợp cả hai**:
   - (a) Chuyển ảnh 8K từ màu RGB sang ảnh xám Grayscale.
   - (b) Duyệt tìm kiếm nước đi trên cây trò chơi cờ vua (Alpha-Beta pruning).
   - (c) Tính hình fractal Mandelbrot (mỗi pixel có số vòng lặp hội tụ rất khác nhau từ 1 đến 10.000).
3. *(Phân tích code)* Điều gì xảy ra trong đoạn `parallel_quicksort` ở trên nếu ta xóa bỏ điều kiện `if (hi - lo < 4096)` và chỉ dừng khi `lo >= hi`?
4. *(So sánh kiến trúc)* Giải thích ngắn gọn vì sao **SPMD** chạy được trên cả máy Shared Memory (OpenMP) lẫn cụm Distributed Memory (MPI).

<details markdown="1">
<summary><strong>Gợi ý hướng giải chi tiết</strong></summary>

1. `chunk = (103 + 7) / 8 = 13`.
   - `tid = 0`: `[0, 13)` (13 phần tử).
   - `tid = 6`: `[78, 91)` (13 phần tử).
   - `tid = 7`: `[91, min(103, 104)) = [91, 103)` (12 phần tử — ít hơn 1 phần tử).
2. (a) **Data Parallelism** thuần túy (mọi pixel độc lập và tốn công hệt nhau); (b) **Task Parallelism** (cây không cân bằng, nhánh bị cắt tỉa động lúc chạy); (c) **Data Parallelism với lập lịch động (`schedule(dynamic)`)** — dữ liệu là lưới pixel nhưng công việc không đều nên cần phát động từng lô nhỏ cho các nhân.
3. Chương trình sẽ sinh ra hàng triệu task siêu nhỏ (tới từng vài phần tử), làm tràn chi phí cấp phát và tranh chấp hàng đợi công việc, khiến thời gian chạy chậm đi rất nhiều.
4. Vì SPMD chỉ là mô hình tổ chức mã nguồn (mọi đơn vị chạy cùng 1 binary và tự phân vai dựa trên ID); nó không giả định các đơn vị có dùng chung RAM hay không. OpenMP dùng `tid` để chia lát trên RAM chung, còn MPI dùng `rank` để chia lát và gửi/nhận dữ liệu qua mạng.

</details>
