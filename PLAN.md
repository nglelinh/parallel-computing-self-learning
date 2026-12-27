# Kế hoạch khoá Tính toán song song tự học

Kho: `nglelinh/parallel-computing-self-learning`. Trang: <https://parallel-computing-self-learning.pages.dev>. Khoá học song ngữ Việt – Anh. Tệp này là kế hoạch; bài giảng viết dần theo các đợt ở mục 9.

## 1. Mục tiêu và đối tượng

**Đối tượng.** Sinh viên năm thứ hai, thứ ba ngành Công nghệ thông tin, khoa học dữ liệu, toán ứng dụng.

**Sau khoá học, người học có thể:**

- giải thích bộ nhớ chia sẻ, truyền thông điệp, SIMD và phân cấp bộ nhớ;
- ước lượng speedup bằng định luật Amdahl, Gustafson và mô hình Roofline;
- viết chương trình Pthreads, OpenMP, CUDA và MPI, nhận ra race condition, deadlock, false sharing;
- cài reduction, scan, histogram, stencil và nhân ma trận theo ô trên GPU;
- dùng truyền tập thể MPI, mô tả MapReduce, Ring-AllReduce và các cách chia song song khi huấn luyện mô hình;
- phân tích prefix song song, phép toán ma trận song song và sắp xếp song song.

## 2. Kiến thức cần có

- C/C++: con trỏ, mảng, hàm.
- Cấu trúc dữ liệu cơ bản.
- Đại số tuyến tính cơ bản.
- Hệ điều hành cơ bản: tiến trình, luồng, bộ nhớ.

## 3. Quy ước viết bài

Theo `course-self-learning-template`.

- Tệp bài: `contents/{vi,en}/chapterCC/_posts/YYYY-MM-DD-CC_LL_Ten_Bai.md`.
- Mỗi bài có đủ bản `vi` và `en`, cùng `chapter` và `order`.
- Văn phong ngắn, giọng sách giáo khoa.
- Mỗi chương có các bài chính và đúng ba bài cuối chương: Thư viện Minh hoạ, Lịch sử, Ứng dụng hiện đại.
- Sách của Norm Matloff, *Programming on Parallel Machines*, giấy phép CC BY-ND 3.0: chỉ gắn liên kết tới bản PDF gốc. Không chép, không dịch nguyên văn, không sửa nội dung sách. Bài giảng và mã nguồn của khoá viết mới.
- Reel Manim: đẩy bản im lặng kèm kịch bản lời dẫn. Chỉ lồng tiếng khi được yêu cầu.
- Không ghi thông tin cá nhân trên trang công khai. Không ghi tiến độ trên trang công khai.

## 4. Tổng quan 15 chương

| Chương | Tên | Bài chính | Bài cuối chương | Tổng |
|---|---|---|---|---|
| 00 | Chuẩn bị | 3 | 3 | 6 |
| 01 | Kiến trúc song song | 4 | 3 | 7 |
| 02 | Hiệu năng | 4 | 3 | 7 |
| 03 | Bộ nhớ chia sẻ | 4 | 3 | 7 |
| 04 | Luồng | 4 | 3 | 7 |
| 05 | OpenMP và SIMD | 4 | 3 | 7 |
| 06 | CUDA cơ bản | 4 | 3 | 7 |
| 07 | Nguyên thủy song song trên GPU | 4 | 3 | 7 |
| 08 | Thrust và kernel hiện đại | 4 | 3 | 7 |
| 09 | Truyền thông điệp và MPI | 4 | 3 | 7 |
| 10 | MapReduce và song song cho học máy | 3 | 3 | 6 |
| 11 | Prefix song song và phép toán ma trận | 4 | 3 | 7 |
| 12 | Sắp xếp song song | 3 | 3 | 6 |
| 13 | Ứng dụng | 4 | 3 | 7 |
| 14 | Thực hành, đồ án và đề thi | 4 | 3 | 7 |
| | **Tổng** | **57** | **45** | **102** |

## 5. Kế hoạch từng chương

### Chương 00. Chuẩn bị / Preparation

Lập trình song song, ôn C/C++ và bố trí bộ nhớ, môi trường gcc, OpenMP, CUDA và MPI.

- **00-01 Lập trình song song và các nền tảng** / Parallel programming and platforms
- **00-02 Ôn C/C++, mảng và bố trí bộ nhớ** / Review of C/C++, arrays and memory layout
- **00-03 Môi trường thực hành: gcc, OpenMP, CUDA, MPI, đo thời gian** / Practice environment: gcc, OpenMP, CUDA, MPI, timing
- **00-04 Thư viện Minh hoạ** / Interactive Illustrations
- **00-05 Lịch sử** / History. Các nền tảng song song: bộ nhớ chia sẻ, truyền thông điệp và SIMD. / Parallel platforms: shared memory, message passing and SIMD.
- **00-06 Ứng dụng hiện đại** / Modern Applications

### Chương 01. Kiến trúc song song / Parallel Architectures

Vì sao dùng hệ song song; bộ nhớ chia sẻ, truyền thông điệp, SIMD; phân cấp bộ nhớ; mô hình lập trình.

- **01-01 Vì sao dùng hệ song song: tốc độ, bộ nhớ, xử lý phân tán** / Why use parallel systems: speed, memory, distributed processing
- **01-02 Bộ nhớ chia sẻ, truyền thông điệp, SIMD** / Shared memory, message passing, SIMD
- **01-03 Phân cấp bộ nhớ: cache, bộ nhớ ảo, lưu trữ mảng** / Memory hierarchy: cache, virtual memory, array storage
- **01-04 Mô hình lập trình: SPMD, song song dữ liệu, song song tác vụ** / Programming models: SPMD, data parallelism, task parallelism
- **01-05 Thư viện Minh hoạ** / Interactive Illustrations
- **01-06 Lịch sử** / History. Phân loại Flynn và các máy song song đầu tiên. / Flynn's taxonomy and the first parallel machines.
- **01-07 Ứng dụng hiện đại** / Modern Applications

### Chương 02. Hiệu năng / Performance

Speedup, hiệu suất, định luật Amdahl và Gustafson, độ trễ, băng thông, mô hình Roofline và cân bằng tải.

- **02-01 Speedup, hiệu suất, định luật Amdahl** / Speedup, efficiency, Amdahl's law
- **02-02 Định luật Gustafson** / Gustafson's law
- **02-03 Độ trễ, băng thông, mô hình Roofline** / Latency, bandwidth, the Roofline model
- **02-04 Cân bằng tải: phân công tĩnh và động, work stealing, bài toán song song độc lập** / Load balancing: static and dynamic assignment, work stealing, independent parallel tasks
- **02-05 Thư viện Minh hoạ** / Interactive Illustrations
- **02-06 Lịch sử** / History. Amdahl (1967), Gustafson (1988) và mô hình Roofline (2009). / Amdahl (1967), Gustafson (1988) and the Roofline model (2009).
- **02-07 Ứng dụng hiện đại** / Modern Applications

### Chương 03. Bộ nhớ chia sẻ / Shared Memory

Mô-đun bộ nhớ, xung đột bank, SMP, NUMA, cache coherence, false sharing, phần cứng đồng bộ và barrier.

- **03-01 Mô-đun bộ nhớ, xen kẽ, xung đột bank** / Memory modules, interleaving, bank conflicts
- **03-02 SMP, NUMA, mạng liên kết** / SMP, NUMA, interconnection networks
- **03-03 Cache coherence, giao thức MESI, false sharing** / Cache coherence, the MESI protocol, false sharing
- **03-04 Phần cứng đồng bộ, cài đặt barrier, affinity, số luồng** / Synchronization hardware, barrier implementation, affinity, thread count
- **03-05 Thư viện Minh hoạ** / Interactive Illustrations
- **03-06 Lịch sử** / History. Giao thức MESI và sự chuyển từ đa bộ xử lý sang chip đa nhân. / The MESI protocol and the shift from multiprocessors to multicore chips.
- **03-07 Ứng dụng hiện đại** / Modern Applications

### Chương 04. Luồng / Threads

Pthreads và C++ threads, mutex, đoạn tới hạn, biến điều kiện, atomic, lock-free, race condition và deadlock.

- **04-01 Pthreads và C++ threads** / Pthreads and C++ threads
- **04-02 Mutex, đoạn tới hạn, biến điều kiện** / Mutexes, critical sections, condition variables
- **04-03 Atomic và lập trình lock-free** / Atomics and lock-free programming
- **04-04 Race condition, deadlock, gỡ lỗi luồng** / Race conditions, deadlocks, debugging threads
- **04-05 Thư viện Minh hoạ** / Interactive Illustrations
- **04-06 Lịch sử** / History. Tiến trình nhẹ và chuẩn POSIX threads. / Lightweight processes and the POSIX threads standard.
- **04-07 Ứng dụng hiện đại** / Modern Applications

### Chương 05. OpenMP và SIMD / OpenMP and SIMD

Vùng parallel, phạm vi biến, vòng for, schedule, reduction, task, khóa, hiệu năng OpenMP và vector hóa SIMD.

- **05-01 Vùng parallel, phạm vi biến shared/private** / Parallel regions, shared and private scope
- **05-02 for, schedule, reduction** / for, schedule, reduction
- **05-03 Task, khóa, hiệu năng OpenMP** / Tasks, locks, OpenMP performance
- **05-04 Vector hóa SIMD** / SIMD vectorization
- **05-05 Thư viện Minh hoạ** / Interactive Illustrations
- **05-06 Lịch sử** / History. OpenMP từ năm 1997 và các tập lệnh vector trên CPU. / OpenMP since 1997 and CPU vector instruction sets.
- **05-07 Ứng dụng hiện đại** / Modern Applications

### Chương 06. CUDA cơ bản / Basic CUDA

SIMT, warp, lưới, khối, luồng, kernel đầu tiên, phân cấp bộ nhớ GPU, coalescing, shared memory và đồng bộ.

- **06-01 SIMT, warp, lưới, khối, luồng** / SIMT, warps, grids, blocks, threads
- **06-02 Kernel đầu tiên: tổng theo hàng** / A first kernel: row sums
- **06-03 Phân cấp bộ nhớ GPU, coalescing, truyền dữ liệu host/device** / GPU memory hierarchy, coalescing, host/device transfers
- **06-04 Shared memory, bank conflict, đồng bộ, kiểm tra lỗi** / Shared memory, bank conflicts, synchronization, error checking
- **06-05 Thư viện Minh hoạ** / Interactive Illustrations
- **06-06 Lịch sử** / History. CUDA năm 2007 và việc dùng GPU cho tính toán tổng quát. / CUDA in 2007 and general-purpose computation on GPUs.
- **06-07 Ứng dụng hiện đại** / Modern Applications

### Chương 07. Nguyên thủy song song trên GPU / Parallel Primitives on GPUs

Reduction, prefix sum, histogram và stencil trên GPU.

- **07-01 Reduction** / Reduction
- **07-02 Prefix sum / scan** / Prefix sum / scan
- **07-03 Histogram** / Histogram
- **07-04 Stencil** / Stencil
- **07-05 Thư viện Minh hoạ** / Interactive Illustrations
- **07-06 Lịch sử** / History. Các nguyên thủy song song trong thư viện tính toán trên GPU. / Parallel primitives in GPU computing libraries.
- **07-07 Ứng dụng hiện đại** / Modern Applications

### Chương 08. Thrust và kernel hiện đại / Thrust and Modern Kernels

Thrust, scatter/gather, iterator, scan, nhân ma trận theo ô, Tensor Cores và Triton.

- **08-01 Thrust: transform, reduce, sort** / Thrust: transform, reduce, sort
- **08-02 Scatter/gather, fancy iterators, scan, trộn Thrust với CUDA** / Scatter/gather, fancy iterators, scan, mixing Thrust with CUDA
- **08-03 Nhân ma trận theo ô (tiling)** / Tiled matrix multiplication
- **08-04 Tensor Cores và Triton** / Tensor Cores and Triton
- **08-05 Thư viện Minh hoạ** / Interactive Illustrations
- **08-06 Lịch sử** / History. Từ thư viện mẫu song song đến Tensor Cores. / From parallel template libraries to Tensor Cores.
- **08-07 Ứng dụng hiện đại** / Modern Applications

### Chương 09. Truyền thông điệp và MPI / Message Passing and MPI

Hệ truyền thông điệp, cụm máy, truyền điểm-điểm, truyền tập thể, truyền không chặn và gỡ lỗi MPI.

- **09-01 Hệ truyền thông điệp, hypercube, cụm máy** / Message-passing systems, hypercubes, clusters
- **09-02 Truyền điểm-điểm** / Point-to-point communication
- **09-03 Truyền tập thể: broadcast, scatter/gather, reduce** / Collective communication: broadcast, scatter/gather, reduce
- **09-04 Truyền không chặn, buffering, gỡ lỗi MPI** / Non-blocking communication, buffering, debugging MPI
- **09-05 Thư viện Minh hoạ** / Interactive Illustrations
- **09-06 Lịch sử** / History. Chuẩn MPI năm 1994 và các cụm máy tính. / The MPI standard of 1994 and computer clusters.
- **09-07 Ứng dụng hiện đại** / Modern Applications

### Chương 10. MapReduce và song song cho học máy / MapReduce and Parallelism for Machine Learning

MapReduce, Hadoop, Spark, Ray, Ring-AllReduce, NCCL và các cách chia song song khi huấn luyện mô hình.

- **10-01 MapReduce và Hadoop** / MapReduce and Hadoop
- **10-02 Spark và Ray** / Spark and Ray
- **10-03 Ring-AllReduce, NCCL, song song dữ liệu, tensor và pipeline** / Ring-AllReduce, NCCL, data, tensor and pipeline parallelism
- **10-04 Thư viện Minh hoạ** / Interactive Illustrations
- **10-05 Lịch sử** / History. MapReduce năm 2004 và huấn luyện phân tán. / MapReduce in 2004 and distributed training.
- **10-06 Ứng dụng hiện đại** / Modern Applications

### Chương 11. Prefix song song và phép toán ma trận / Parallel Prefix and Matrix Operations

Prefix song song, nhân ma trận, lũy thừa ma trận, giải hệ tuyến tính, trị riêng, ma trận thưa và SpMV.

- **11-01 Prefix song song: chiến lược và cài đặt** / Parallel prefix: strategies and implementations
- **11-02 Nhân ma trận song song, lũy thừa ma trận** / Parallel matrix multiplication, matrix powers
- **11-03 Giải hệ tuyến tính song song, trị riêng** / Parallel solution of linear systems, eigenvalues
- **11-04 Ma trận thưa, SpMV, thư viện** / Sparse matrices, SpMV, libraries
- **11-05 Thư viện Minh hoạ** / Interactive Illustrations
- **11-06 Lịch sử** / History. Prefix song song và thư viện đại số tuyến tính song song. / Parallel prefix and parallel linear-algebra libraries.
- **11-07 Ứng dụng hiện đại** / Modern Applications

### Chương 12. Sắp xếp song song / Parallel Sorting

Quicksort, mergesort, odd-even transposition, shearsort, bucket sort, radix sort và enumeration sort.

- **12-01 Quicksort và mergesort song song** / Parallel quicksort and mergesort
- **12-02 Odd-even transposition và shearsort** / Odd-even transposition and shearsort
- **12-03 Bucket sort có lấy mẫu, radix sort, enumeration sort** / Sampled bucket sort, radix sort, enumeration sort
- **12-04 Thư viện Minh hoạ** / Interactive Illustrations
- **12-05 Lịch sử** / History. Mạng sắp xếp và các thuật toán sắp xếp song song. / Sorting networks and parallel sorting algorithms.
- **12-06 Ứng dụng hiện đại** / Modern Applications

### Chương 13. Ứng dụng / Applications

DFT và FFT song song, xử lý ảnh, ước lượng mật độ, phân cụm, PCA, itemset và mô phỏng Monte Carlo.

- **13-01 DFT và FFT song song** / Parallel DFT and FFT
- **13-02 Xử lý ảnh song song** / Parallel image processing
- **13-03 Mật độ, phân cụm, PCA, itemset** / Density estimation, clustering, PCA, itemsets
- **13-04 Mô phỏng Monte Carlo** / Monte Carlo simulation
- **13-05 Thư viện Minh hoạ** / Interactive Illustrations
- **13-06 Lịch sử** / History. FFT năm 1965 và tính toán song song trong khoa học dữ liệu. / The FFT in 1965 and parallel computation in data science.
- **13-07 Ứng dụng hiện đại** / Modern Applications

### Chương 14. Thực hành, đồ án và đề thi / Labs, Projects and Exams

Lab OpenMP, lab CUDA, lab MPI, đồ án và đề thi các trường.

- **14-01 Lab OpenMP: đo speedup** / OpenMP lab: measuring speedup
- **14-02 Lab CUDA: reduction và nhân ma trận** / CUDA lab: reduction and matrix multiplication
- **14-03 Lab MPI: truyền tập thể** / MPI lab: collective communication
- **14-04 Đồ án và đề thi các trường** / Projects and university exams
- **14-05 Thư viện Minh hoạ** / Interactive Illustrations
- **14-06 Lịch sử** / History. Đo hiệu năng trong thực hành tính toán song song. / Performance measurement in parallel computing practice.
- **14-07 Ứng dụng hiện đại** / Modern Applications

## 6. Minh hoạ

- Đường cong speedup theo Amdahl và Gustafson.
- Mô hình Roofline.
- False sharing trên một dòng cache.
- Phân kỳ warp.
- Cây prefix sum / scan.
- Ring-AllReduce.

## 7. Reel

Reel dọc 9:16, bản im lặng, kèm kịch bản lời dẫn tiếng Việt có mốc thời gian. Không lồng tiếng nếu chưa được yêu cầu.

Đề xuất: `amdahl-speedup`, `false-sharing`, `warp-divergence`, `gpu-reduction`, `prefix-scan`, `tiled-gemm`, `mpi-collectives`, `ring-allreduce`.

## 8. Liên kết sang các khoá khác

- `linear-algebra-self-learning`: ma trận, hệ tuyến tính, trị riêng.
- `numerical-methods-self-learning`: sai số, giải hệ tuyến tính, FFT.
- `deep-learning-self-learning`: nhân ma trận trên GPU, huấn luyện phân tán.
- `optimization-for-data-science-self-learning`: tính toán song song cho tối ưu.

## 9. Thứ tự xây dựng

- **Đợt 1.** Khung repo, cấu hình, trang chủ, trang chương, `PLAN.md`, Cloudflare Pages.
- **Đợt 2.** Chương 00–05.
- **Đợt 3.** Chương 06–08.
- **Đợt 4.** Chương 09–14, Minh hoạ.
- **Đợt 5.** Search Console và sitemap.

Đợt 1 đã dựng khung. Các bài chưa viết.

## 10. Câu hỏi còn mở

- Callback OAuth `https://parallel-computing-self-learning.pages.dev/auth/callback` cần được đăng ký phía Mezon nếu chưa có.
- Ba secret Mezon trên project Pages (`MEZON_CLIENT_ID`, `MEZON_CLIENT_SECRET`, `SESSION_SECRET`) cần đặt nếu chưa sao chép được từ project khác.

## 11. Tài liệu tham khảo

### Sách

- N. Matloff, *Programming on Parallel Machines*, UC Davis. <https://heather.cs.ucdavis.edu/matloff/public_html/158/PLN/ParProcBook.pdf>. CC BY-ND 3.0. Chỉ liên kết ngoài.
- D. B. Kirk, W. W. Hwu, *Programming Massively Parallel Processors*, 4th ed. <https://shop.elsevier.com/books/programming-massively-parallel-processors/hwu/978-0-323-91231-0>. Mạnh về CUDA, bộ nhớ GPU và tối ưu kernel. Dùng cho Chương 06–08.
- P. Pacheco, *An Introduction to Parallel Programming*. <https://www.cs.usfca.edu/~peter/ipp/>. Nhập môn MPI, Pthreads và OpenMP. Dùng cho Chương 04, 05, 09.
- V. Eijkhout, *The Art of HPC*, tập *Parallel Programming for Science and Engineering*. <https://theartofhpc.com/pcse.html>, trang chung <https://theartofhpc.com/>. Sách mở về MPI và tính toán khoa học. Dùng cho Chương 01, 09, 11.

### Khóa học

- Stanford CS149, Parallel Computing. <https://gfxcourses.stanford.edu/cs149/fall25>. Mô hình lập trình song song và quan hệ với phần cứng. Chương 01–06.
- CMU 15-418/15-618, Parallel Computer Architecture and Programming. <https://www.cs.cmu.edu/afs/cs/academic/class/15418-s26/www/>. Kiến trúc song song và kỹ thuật lập trình. Chương 01, 03, 06.
- UC Berkeley CS267, Applications of Parallel Computers. <https://sites.google.com/lbl.gov/cs267-spr2025/>. Thuật toán song song cho tính toán khoa học, đại số tuyến tính dày và thưa. Chương 02, 11.
- MIT OCW 6.172, Performance Engineering of Software Systems. <https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/>. Hiệu năng, cache và đa nhân. Chương 02–05.
- UIUC ECE 408 / CS 483, Applied Parallel Programming. <https://lumetta.ece.illinois.edu/408-Sum26/index.html>. Lập trình CUDA, tối ưu bộ nhớ, reduction, tích chập, nhân ma trận. Chương 06–08.
- ETH Zürich DPHPC, Design of Parallel and High-Performance Computing. <https://spcl.inf.ethz.ch/Teaching/2024-dphpc/>. Mô hình hiệu năng, MPI và mạng. Chương 02, 09, 10.
- Cornell CS 5220, Applications of Parallel Computers. <https://www.cs.cornell.edu/courses/cs5220/2024fa/>. Ứng dụng trên bộ nhớ chia sẻ và phân tán. Chương 05, 09, 11.
- Georgia Tech CSE 6220, Introduction to High-Performance Computing. <https://cse6220.gatech.edu/fa26-oms/>. Thuật toán song song và tính cục bộ dữ liệu. Chương 11, 12.
- MIT 18.337, Parallel Computing and Scientific Machine Learning. <https://github.com/mitmath/18337>. Song song và học máy khoa học. Chương 08, 10, 13.
- Cambridge, Advanced Computer Architecture. <https://www.cl.cam.ac.uk/teaching/2627/AdComArch/>. Kiến trúc đa nhân, phân cấp bộ nhớ và nhất quán cache. Chương 01, 03.
- GPU MODE lectures. <https://github.com/gpu-mode/lectures>. Kernel GPU hiện đại và Triton. Chương 08.
