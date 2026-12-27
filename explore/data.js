/* Dữ liệu 4 cấp song ngữ VI/EN cho Trình khám phá Hệ thống Song song (/explore/) */
window.EXPLORE_CHAPTERS = {
  "00": { vi: "Nền tảng lập trình song song & Bộ nhớ C++", en: "Parallel Platforms & C++ Memory Layout" },
  "01": { vi: "Giới thiệu Tính toán Song song & Phân cấp bộ nhớ", en: "Parallel Computing & Memory Hierarchy" },
  "02": { vi: "Mô hình Hiệu năng: Amdahl, Gustafson & Roofline", en: "Performance Models: Amdahl, Gustafson & Roofline" },
  "03": { vi: "Kiến trúc Bộ nhớ chia sẻ: NUMA, MESI & False Sharing", en: "Shared-Memory Hardware: NUMA, MESI & False Sharing" },
  "04": { vi: "Lập trình Đa luồng: Pthreads, C++ Threads & Lock-Free", en: "Multithreading: C++ Threads, Mutex & Lock-Free" },
  "05": { vi: "OpenMP & Vector hóa SIMD (AVX2 / AVX-512)", en: "OpenMP & SIMD Vectorization" },
  "06": { vi: "Lập trình GPU với CUDA: SIMT, Coalescing & Shared Memory", en: "GPU Programming with CUDA: SIMT, Coalescing & Shared Mem" },
  "07": { vi: "Các mẫu thuật toán GPU: Reduction, Scan, Histogram & Stencil", en: "GPU Parallel Patterns: Reduction, Scan, Histogram & Stencil" },
  "08": { vi: "Thrust, Tiled GEMM, Tensor Cores & Triton", en: "Thrust, Tiled GEMM, Tensor Cores & Triton" },
  "09": { vi: "Bộ nhớ Phân tán & Lập trình MPI", en: "Distributed Memory & MPI" },
  "10": { vi: "Dữ liệu lớn & AI Phân tán: Spark, Ray & Ring-AllReduce", en: "Big Data & Distributed AI: Spark, Ray & Ring-AllReduce" },
  "11": { vi: "Đại số Tuyến tính Song song: SUMMA, Red-Black & CSR SpMV", en: "Parallel Numerical Linear Algebra & SpMV" },
  "12": { vi: "Sắp xếp Song song: Quicksort, Bitonic, Sample & Radix Sort", en: "Parallel Sorting: Sample & GPU Radix Sort" },
  "13": { vi: "FFT Song song, Xử lý Ảnh, K-Means & Monte Carlo", en: "Parallel FFT, Image Processing, K-Means & Monte Carlo" },
  "14": { vi: "Phòng Lab tổng hợp OpenMP, CUDA & MPI", en: "Capstone OpenMP, CUDA & MPI Labs" }
};

window.EXPLORE_NODES = {
  cluster: {
    id: "cluster", level: 1, parent: null, scene: "cluster",
    children: ["node", "interconnect", "ring-allreduce"],
    rel: ["node", "interconnect", "ring-allreduce", "gpu-device"],
    chapters: ["01", "09", "10", "14"],
    title: { vi: "Cụm Siêu máy tính & AI Phân tán", en: "Supercomputer & Distributed AI Cluster" },
    lead: {
      vi: "Hàng chục đến hàng nghìn nút máy chủ nối qua InfiniBand RDMA để giải các bài toán vượt xa RAM và sức tính của một máy đơn lẻ.",
      en: "Tens to thousands of compute nodes linked by InfiniBand RDMA to solve workloads far exceeding one server's RAM and compute."
    },
    what: {
      vi: "Một cụm tính toán hiệu năng cao (HPC / AI Cluster) kết hợp nhiều nút máy chủ độc lập (Compute Nodes), mỗi nút có CPU đa nhân NUMA và 4–8 GPU, kết nối qua bộ chuyển mạch mạng siêu tốc độ thấp độ trễ (InfiniBand HDR/NDR).",
      en: "An HPC or AI Cluster combines independent compute nodes—each hosting multi-socket CPUs and 4–8 GPUs—connected through low-latency, high-bandwidth switches (InfiniBand HDR/NDR)."
    },
    how: {
      vi: "Các tiến trình MPI (hoặc PyTorch DDP/FSDP) chạy theo mô hình SPMD: mỗi nút giữ một phần dữ liệu riêng trong RAM/VRAM cục bộ, tính toán độc lập rồi đồng bộ biên Halo (`MPI_Isend/Irecv`) hoặc cộng dồn gradient (`Ring-AllReduce`).",
      en: "MPI ranks (or PyTorch DDP/FSDP workers) run SPMD: each node holds a partition of the data in local RAM/VRAM, computes independently, and exchanges halos (`MPI_Isend/Irecv`) or gradients (`Ring-AllReduce`)."
    },
    why: {
      vi: "Một mô hình LLM 70B–671B tham số cần hàng Terabyte VRAM, còn mô phỏng khí hậu toàn cầu cần hàng chục Terabyte RAM — chỉ cụm phân tán mới mở rộng tuyến tính theo Định luật Gustafson (Weak Scaling).",
      en: "A 70B–671B parameter LLM needs terabytes of VRAM and global climate models need tens of terabytes of RAM—only distributed clusters scale via Gustafson's Law."
    },
    specs: [
      [{ vi: "Liên kết liên nút", en: "Inter-node Fabric" }, "InfiniBand NDR 400 Gbps (RDMA, ~1.5 µs)"],
      [{ vi: "Liên kết nội nút GPU", en: "Intra-node GPU Fabric" }, "NVLink 4/5 (900–1,800 GB/s)"],
      [{ vi: "Mô hình lập trình", en: "Programming Stack" }, "MPI + OpenMP + CUDA / NCCL"]
    ],
    fact: {
      vi: "Trong siêu máy tính Top500 hiện đại, hơn 95% hiệu năng FLOP/s đến từ GPU bên trong từng nút, nhưng yếu tố quyết định độ mở rộng lại là băng thông mạng liên nút!",
      en: "In modern Top500 supercomputers, over 95% of peak FLOP/s comes from GPUs inside each node, yet scaling efficiency is governed by inter-node network bandwidth!"
    }
  },

  interconnect: {
    id: "interconnect", level: 1, parent: "cluster", scene: "interconnect",
    children: [],
    rel: ["cluster", "ring-allreduce", "pcie-nvlink"],
    chapters: ["09", "11", "13"],
    title: { vi: "Mạng InfiniBand RDMA & Mô hình Hockney", en: "InfiniBand RDMA & Hockney α–β Model" },
    lead: {
      vi: "Xương sống truyền thông điệp của cụm phân tán: bỏ qua nhân hệ điều hành (kernel-bypass) để đạt độ trễ ~1–2 µs.",
      en: "The communication backbone of distributed clusters: kernel-bypass RDMA delivering ~1–2 µs latency."
    },
    what: {
      vi: "RDMA (Remote Direct Memory Access) cho phép card mạng của nút A đọc/ghi trực tiếp vào RAM hoặc VRAM GPU (GPUDirect RDMA) của nút B mà không cần CPU sao chép trung gian.",
      en: "RDMA lets Node A's NIC transfer directly to Node B's RAM or GPU VRAM (GPUDirect RDMA) without CPU bounce buffers."
    },
    how: {
      vi: "Thời gian truyền n byte tuân theo mô hình Hockney T = α + n/β. Để tránh lãng phí hàng nghìn lần độ trễ khởi tạo α, lập trình viên phải gom gói tin nhỏ thành mảng lớn và dùng MPI_Isend/MPI_Irecv chồng lấn mạng với tính toán lõi.",
      en: "Transfer time follows Hockney's model T = α + n/β. Coalesce small messages into bulk buffers and overlap transfers with interior compute using MPI_Isend/MPI_Irecv."
    },
    why: {
      vi: "Gửi lẻ 100,000 số double tốn ~200 ms, trong khi gom thành 1 gói 800 KB chỉ tốn ~42 µs — chênh lệch gần 5,000 lần!",
      en: "Sending 100,000 doubles individually takes ~200 ms, whereas coalescing them into one 800 KB message takes ~42 µs — nearly 5,000× faster!"
    },
    specs: [
      [{ vi: "Độ trễ α (InfiniBand)", en: "Latency α (InfiniBand)" }, "1.2–2.0 µs"],
      [{ vi: "Băng thông β (NDR 400G)", en: "Bandwidth β (NDR 400G)" }, "~50 GB/s per port"],
      [{ vi: "Phép tập thể nặng nhất", en: "Heaviest Collective" }, "MPI_Alltoall (3D FFT, MoE AI)"]
    ],
    fact: {
      vi: "Nhờ GPUDirect RDMA, gói tin gradient có thể đi thẳng từ VRAM GPU máy A qua NIC sang VRAM GPU máy B mà không bao giờ chạm vào RAM CPU!",
      en: "With GPUDirect RDMA, gradient packets travel directly from GPU A's VRAM through the NIC to GPU B's VRAM without ever touching host RAM!"
    }
  },

  "ring-allreduce": {
    id: "ring-allreduce", level: 1, parent: "cluster", scene: "ring",
    children: [],
    rel: ["cluster", "interconnect", "gpu-device"],
    chapters: ["10", "14"],
    title: { vi: "Ring-AllReduce (NCCL) & Song song 3D LLM", en: "Ring-AllReduce (NCCL) & 3D LLM Parallelism" },
    lead: {
      vi: "Thuật toán đồng bộ gradient tối ưu băng thông: tổng lưu lượng mỗi GPU < 2N, hoàn toàn độc lập với số lượng GPU P!",
      en: "Bandwidth-optimal gradient synchronization: total bytes sent per GPU stays < 2N regardless of GPU count P!"
    },
    what: {
      vi: "Ring-AllReduce sắp xếp P GPU thành một vòng tròn logic và chia mảng gradient N phần tử thành P mảnh đều nhau để tận dụng đồng thời mọi liên kết gửi/nhận.",
      en: "Ring-AllReduce arranges P GPUs in a logical ring and slices an N-element gradient buffer into P chunks to saturate every link simultaneously."
    },
    how: {
      vi: "Gồm đúng 2 pha: (1) Reduce-Scatter (P−1 bước): mỗi GPU gửi 1 mảnh sang phải và cộng dồn mảnh nhận được; (2) AllGather (P−1 bước): phát tán mảnh tổng hoàn chỉnh đi khắp vòng. Tổng dữ liệu mỗi GPU gửi là 2·((P−1)/P)·N.",
      en: "Two phases: (1) Reduce-Scatter (P−1 steps) accumulates one complete chunk per GPU; (2) AllGather (P−1 steps) circulates every finished chunk around the ring. Total traffic per GPU is 2·((P−1)/P)·N."
    },
    why: {
      vi: "Khác với Parameter Server bị nghẽn cổ chai ở nút trung tâm khi tăng P, Ring-AllReduce cho phép huấn luyện LLM trên hàng nghìn GPU với hiệu suất mở rộng trên 85%.",
      en: "Unlike centralized Parameter Servers that saturate at scale, Ring-AllReduce enables 85%+ scaling efficiency across thousands of GPUs."
    },
    specs: [
      [{ vi: "Lưu lượng / GPU", en: "Traffic / GPU" }, "2 · ((P − 1) / P) · N  (< 2N)"],
      [{ vi: "Số bước độ trễ", en: "Latency Steps" }, "2 · (P − 1) hops"],
      [{ vi: "Song song 3D LLM", en: "3D LLM Parallelism" }, "DP (FSDP/ZeRO) × TP (NVLink) × PP (IB)"]
    ],
    fact: {
      vi: "Trong PyTorch DDP, ngay khi tầng cuối cùng của mạng nơ-ron tính xong gradient ở pha Backward, NCCL lập tức chạy Ring-AllReduce chồng lấn ngay trong lúc các tầng đầu vẫn đang tính!",
      en: "In PyTorch DDP, NCCL begins Ring-AllReduce on completed gradient buckets immediately during the backward pass, hiding communication behind compute!"
    }
  },

  node: {
    id: "node", level: 2, parent: "cluster", scene: "node",
    children: ["cpu-multicore", "numa-memory", "gpu-device", "pcie-nvlink"],
    rel: ["cluster", "cpu-multicore", "numa-memory", "gpu-device", "pcie-nvlink"],
    chapters: ["00", "01", "03", "06"],
    title: { vi: "Nút Tính toán Đa Socket (NUMA + GPU)", en: "Multi-Socket Compute Node (NUMA + GPU)" },
    lead: {
      vi: "Một máy chủ HPC/AI hoàn chỉnh: 2 Socket CPU NUMA với DDR5 cục bộ nối qua UPI/Infinity Fabric và cụm GPU HBM3 qua PCIe/NVLink.",
      en: "A complete HPC/AI server node: dual-socket NUMA CPUs with local DDR5 linked by UPI/Infinity Fabric, plus HBM3 GPUs over PCIe/NVLink."
    },
    what: {
      vi: "Bên trong mỗi nút cụm là một hệ thống lai (Heterogeneous Node) gồm CPU đa nhân tối ưu độ trễ cho điều khiển/OpenMP và GPU tối ưu thông lượng cho toán tử ma trận/CUDA.",
      en: "Each cluster node is a heterogeneous server pairing latency-optimized multi-core CPUs (OpenMP) with throughput-optimized GPUs (CUDA/Triton)."
    },
    how: {
      vi: "CPU đọc RAM cục bộ của Socket mình với độ trễ ~80 ns; nếu đọc sang RAM của Socket bên kia qua liên kết UPI, độ trễ tăng gần gấp đôi (~150 ns). Dữ liệu cần tăng tốc sẽ được đẩy qua bus PCIe sang VRAM GPU bằng DMA.",
      en: "CPUs access local-socket DRAM in ~80 ns, whereas remote-socket reads over UPI cost ~150 ns. Compute-heavy tensors transfer over PCIe DMA into GPU HBM3."
    },
    why: {
      vi: "Hiểu rõ sơ đồ vật lý của nút giúp bạn tránh hai lỗi đắt giá nhất: khởi tạo tuần tự làm lệch NUMA (First-Touch) và truyền dữ liệu qua PCIe nhiều lần không cần thiết.",
      en: "Knowing the node topology prevents two costly bugs: serial initialization skewing NUMA First-Touch placement and redundant PCIe round-trips."
    },
    specs: [
      [{ vi: "CPU (2 Socket)", en: "CPUs (2 Sockets)" }, "64–256 nhân vật lý, DDR5 400–800 GB/s"],
      [{ vi: "GPU (4–8 card)", en: "GPUs (4–8 cards)" }, "HBM3 3.35 TB/s mỗi card, NVLink 900 GB/s"],
      [{ vi: "Bus CPU ↔ GPU", en: "Host ↔ Device Bus" }, "PCIe Gen5 x16 (~64 GB/s mỗi chiều)"]
    ],
    fact: {
      vi: "Băng thông HBM bên trong 1 GPU (3,350 GB/s) nhanh gấp hơn 50 lần bus PCIe nối CPU với GPU (64 GB/s) — vì vậy hãy giữ dữ liệu ở trên GPU lâu nhất có thể!",
      en: "On-GPU HBM3 (3,350 GB/s) is over 50× faster than the PCIe Gen5 link (64 GB/s) — always keep working datasets resident on the GPU!"
    }
  },

  "numa-memory": {
    id: "numa-memory", level: 2, parent: "node", scene: "numa",
    children: [],
    rel: ["node", "cpu-multicore", "cache-mesi"],
    chapters: ["03", "05"],
    title: { vi: "Bộ nhớ NUMA, First-Touch & Memory Banks", en: "NUMA Memory, First-Touch & Bank Interleaving" },
    lead: {
      vi: "Không phải mọi byte RAM đều cách đều nhân CPU: truy cập Local vs Remote và xen kẽ Bank quyết định 2–4× băng thông.",
      en: "Not all RAM bytes sit equidistant from every core: Local vs. Remote NUMA hops and Bank Interleaving govern real memory bandwidth."
    },
    what: {
      vi: "Kiến trúc NUMA gắn các thanh DRAM trực tiếp vào từng Socket CPU. Bên trong DRAM, bộ nhớ tiếp tục chia thành nhiều Bank độc lập theo địa chỉ bank = addr mod B để phục vụ song song truy cập stride-1.",
      en: "NUMA attaches local DRAM channels to each CPU socket. Inside DRAM, low-order bank interleaving (addr mod B) serves stride-1 streams in parallel."
    },
    how: {
      vi: "Linux áp dụng chính sách First-Touch: trang nhớ vật lý được đặt ở Socket của luồng đầu tiên ghi vào nó. Khởi tạo mảng song song bằng #pragma omp parallel for schedule(static) đảm bảo mỗi Socket tự sở hữu dữ liệu của mình.",
      en: "Linux First-Touch pins each physical page to the socket of the first thread that writes it. Always initialize arrays in parallel using the exact same static schedule as compute."
    },
    why: {
      vi: "Khởi tạo mảng tuần tự trên luồng 0 dồn 100% RAM về Socket 0, làm toàn bộ các nhân ở Socket 1 bị thắt cổ chai xuyên UPI và mất tới 45% tốc độ!",
      en: "Serial initialization on Thread 0 pins 100% of data to Socket 0, starving Socket 1 cores over UPI and sacrificing up to 45% throughput!"
    },
    specs: [
      [{ vi: "Độ trễ Local DRAM", en: "Local DRAM Latency" }, "~75–90 ns"],
      [{ vi: "Độ trễ Remote DRAM", en: "Remote DRAM Latency" }, "~135–180 ns (1.8–2.2×)"],
      [{ vi: "Công cụ kiểm tra", en: "Inspection Tool" }, "numactl --hardware, OMP_PROC_BIND=spread"]
    ],
    fact: {
      vi: "Chỉ cần thêm 1 dòng #pragma omp parallel for cho vòng lặp khởi tạo mảng đầu chương trình có thể giúp bài toán Memory-Bound chạy nhanh gấp 1.8× trên máy 2-Socket!",
      en: "Adding a single #pragma omp parallel for to your array initialization loop can speed up memory-bound codes by 1.8× on dual-socket servers!"
    }
  },

  "pcie-nvlink": {
    id: "pcie-nvlink", level: 2, parent: "node", scene: "streams",
    children: [],
    rel: ["node", "gpu-device", "interconnect"],
    chapters: ["06", "08"],
    title: { vi: "PCIe vs NVLink & Chồng lấn CUDA Streams", en: "PCIe vs. NVLink & CUDA Streams Overlap" },
    lead: {
      vi: "Ẩn độ trễ truyền PCIe chậm chạp bằng Pinned Memory (cudaMallocHost) và pipeline 3 tầng trên nhiều CUDA Streams.",
      en: "Hide slow PCIe transfers behind compute using Pinned Host Memory (cudaMallocHost) and multi-stream 3-stage pipelines."
    },
    what: {
      vi: "PCIe nối CPU với GPU (~25–64 GB/s), còn NVLink nối trực tiếp các GPU với nhau (~900 GB/s). Bộ điều khiển Copy Engine trên GPU có thể truyền H2D/D2H đồng thời khi các SM đang chạy Kernel.",
      en: "PCIe links CPU to GPU (~25–64 GB/s), while NVLink connects GPUs directly (~900 GB/s). Separate DMA copy engines overlap H2D/D2H with SM compute."
    },
    how: {
      vi: "Chia dữ liệu thành K mảnh trên K CUDA Streams: Stream 0 chạy Kernel mảnh 0, Stream 1 đồng thời truyền H2D mảnh 1, và Stream 2 truyền D2H kết quả trước đó. Bắt buộc cấp phát RAM Host bằng cudaMallocHost (Pinned).",
      en: "Slice work into K chunks across K streams so H2D[i+1], Kernel[i], and D2H[i-1] execute concurrently. Pinned host buffers (cudaMallocHost) are mandatory for true async DMA."
    },
    why: {
      vi: "Với các tác vụ có thời gian truyền PCIe tương đương thời gian tính, pipeline 4 Streams rút tổng thời gian chạy xuống gần một nửa (~2× tăng tốc) mà không cần sửa thuật toán!",
      en: "When PCIe transfer time rivals compute time, a 4-stream pipeline cuts total wall-clock time nearly in half (~2× speedup)!"
    },
    specs: [
      [{ vi: "PCIe Gen4 x16", en: "PCIe Gen4 x16" }, "~25–32 GB/s"],
      [{ vi: "PCIe Gen5 x16", en: "PCIe Gen5 x16" }, "~50–64 GB/s"],
      [{ vi: "NVLink 4 (H100)", en: "NVLink 4 (H100)" }, "900 GB/s bidirectional"]
    ],
    fact: {
      vi: "Nếu bạn quên dùng cudaMallocHost mà truyền mảng malloc thường vào cudaMemcpyAsync, CUDA sẽ âm thầm biến nó thành đồng bộ và phá hỏng toàn bộ chồng lấn!",
      en: "Passing pageable malloc buffers to cudaMemcpyAsync silently degrades into blocking synchronous copies, destroying all stream overlap!"
    }
  },

  "cpu-multicore": {
    id: "cpu-multicore", level: 3, parent: "node", scene: "cpu",
    children: ["cache-mesi", "simd-alu", "openmp-threads"],
    rel: ["node", "cache-mesi", "simd-alu", "openmp-threads"],
    chapters: ["00", "01", "03", "04", "05"],
    title: { vi: "CPU Đa nhân & Bus Đồng bộ Cache", en: "Multi-Core CPU & Coherence Ring Bus" },
    lead: {
      vi: "Nhiều nhân CPU độc lập chia sẻ chung L3 Cache và RAM chính, phối hợp qua giao thức MESI ở cấp Cache Line 64 byte.",
      en: "Independent CPU cores with private L1/L2 caches sharing L3 and RAM, kept coherent in 64-byte Cache Lines via MESI."
    },
    what: {
      vi: "Mỗi nhân CPU là một bộ xử lý hoàn chỉnh có tập thanh ghi, ALU vector SIMD (AVX2/AVX-512) và L1/L2 Cache riêng, nối với nhau qua Ring Bus / Mesh để duy trì góc nhìn bộ nhớ thống nhất.",
      en: "Each CPU core houses private registers, SIMD vector ALUs (AVX2/AVX-512), and private L1/L2 caches linked by a coherence ring or mesh."
    },
    how: {
      vi: "Hệ điều hành và OpenMP/std::thread phân phối luồng lên các nhân. Khi luồng truy cập dữ liệu liên tiếp (Row-Major / SoA), tỷ lệ L1/L2 hit đạt >95%; ngược lại, False Sharing gây bão gói hủy MESI làm chậm toàn bộ hệ thống.",
      en: "OpenMP/std::thread schedule threads onto cores. Contiguous Row-Major/SoA streams hit L1/L2 >95% of the time, while False Sharing triggers MESI invalidation storms."
    },
    why: {
      vi: "Khai thác trọn vẹn CPU đòi hỏi đồng thời 3 tầng song song: đa nhân (OpenMP) × 8–16 làn vector (SIMD) × thân thiện Cache Line 64B (SoA + alignas(64)).",
      en: "Peak CPU speed combines three layers simultaneously: multi-core (OpenMP) × 8–16 vector lanes (SIMD) × 64B cache-line hygiene (SoA + alignas(64))."
    },
    specs: [
      [{ vi: "Độ trễ L1 / L2 / L3", en: "L1 / L2 / L3 Latency" }, "~1 ns / ~4 ns / ~14 ns"],
      [{ vi: "Kích thước Cache Line", en: "Cache Line Size" }, "64 bytes (8 double / 16 float)"],
      [{ vi: "Chiều rộng SIMD", en: "SIMD Width" }, "256-bit (AVX2) / 512-bit (AVX-512)"]
    ],
    fact: {
      vi: "Một phép đọc RAM (60 ns) tốn thời gian bằng khoảng 240 chu kỳ CPU — đủ để 1 nhân CPU thực hiện gần 2,000 phép toán dấu phẩy động AVX2!",
      en: "A single 60 ns DRAM miss stalls a CPU core for ~240 cycles—long enough for AVX2 FMA units to execute nearly 2,000 floating-point operations!"
    }
  },

  "cache-mesi": {
    id: "cache-mesi", level: 4, parent: "cpu-multicore", scene: "mesi",
    children: [],
    rel: ["cpu-multicore", "numa-memory", "simd-alu"],
    chapters: ["01", "03"],
    title: { vi: "Cache Line 64B, MESI & AoS vs SoA", en: "64B Cache Line, MESI & AoS vs. SoA" },
    lead: {
      vi: "Hiểu 4 trạng thái M–E–S–I để diệt tận gốc False Sharing (alignas(64)) và tăng 4× hiệu suất băng thông bằng bố cục SoA.",
      en: "Master M–E–S–I transitions to eliminate False Sharing (alignas(64)) and quadruple cache-line utilization with SoA layouts."
    },
    what: {
      vi: "Phần cứng chỉ truyền và đồng bộ dữ liệu theo khối 64 byte (Cache Line). Giao thức MESI gắn 1 trong 4 nhãn (Modified, Exclusive, Shared, Invalid) cho mỗi dòng trong L1/L2 của từng nhân.",
      en: "Hardware moves and tracks coherence strictly in 64-byte Cache Lines, tagging each core's L1/L2 copy as Modified, Exclusive, Shared, or Invalid."
    },
    how: {
      vi: "Nếu 4 luồng ghi vào 4 biến c[0..3] nằm sát nhau trong cùng 64B, mỗi lần ghi phát RFO hủy bản sao của 3 nhân kia (+45 ns). Tách mỗi biến bằng alignas(64) giữ cả 4 nhân ở trạng thái M độc quyền (+2 ns L1 hit)!",
      en: "Packing 4 thread counters into one 64B line forces 45 ns RFO invalidation ping-pong on every increment. Padding with alignas(64) keeps all 4 cores in exclusive M state (~2 ns L1 hits)!"
    },
    why: {
      vi: "False Sharing không hề gây lỗi sai kết quả nhưng có thể làm chương trình 8 nhân chạy chậm hơn bản 1 nhân từ 5–20 lần!",
      en: "False Sharing never breaks correctness yet silently makes an 8-core program run 5–20× slower than a single core!"
    },
    specs: [
      [{ vi: "L1 Hit (M/E/S)", en: "L1 Hit (M/E/S)" }, "~1–2 ns"],
      [{ vi: "MESI RFO Ping-Pong", en: "MESI RFO Bounce" }, "~40–60 ns"],
      [{ vi: "Hiệu suất dòng AoS vs SoA", en: "Line Use AoS vs SoA" }, "25% (AoS) vs 100% (SoA)"]
    ],
    fact: {
      vi: "Bạn có thể thử trực tiếp mô phỏng CPU Viz tương tác từng nano-giây cho cả AoS/SoA và False Sharing ngay trong Bài 01-03 và Bài 03-03!",
      en: "Try our nanosecond-stepped CPU Viz simulators for both AoS/SoA and False Sharing directly inside Lessons 01-03 and 03-03!"
    }
  },

  "simd-alu": {
    id: "simd-alu", level: 4, parent: "cpu-multicore", scene: "simd",
    children: [],
    rel: ["cpu-multicore", "cache-mesi", "openmp-threads"],
    chapters: ["01", "05"],
    title: { vi: "Thanh ghi Vector SIMD (AVX2 / 8 làn FMA)", en: "SIMD Vector Unit (AVX2 / 8-Lane FMA)" },
    lead: {
      vi: "Một lệnh máy vfmadd213ps thực thi đồng thời 8 phép nhân-cộng float32 ngay bên trong một nhân CPU duy nhất.",
      en: "One vfmadd213ps instruction computes 8 float32 fused multiply-adds simultaneously inside a single CPU core."
    },
    what: {
      vi: "SIMD (Single Instruction, Multiple Data) mở rộng thanh ghi từ 32/64 bit lên 256 bit (YMM — 8 float) hoặc 512 bit (ZMM — 16 float) để tính đồng loạt nhiều phần tử mảng trong 1 chu kỳ.",
      en: "SIMD widens registers to 256-bit (YMM: 8 floats) or 512-bit (ZMM: 16 floats), executing identical math across all lanes in lockstep."
    },
    how: {
      vi: "Bố trí dữ liệu liên tiếp (SoA), gắn __restrict__ cho con trỏ và dùng #pragma omp parallel for simd với cờ -O3 -march=native để trình biên dịch tự sinh lệnh vector AVX2/FMA.",
      en: "Use contiguous SoA arrays, __restrict__ pointers, and #pragma omp parallel for simd with -O3 -march=native so the compiler emits AVX2/FMA instructions."
    },
    why: {
      vi: "Mã vô hướng (scalar) chỉ dùng Làn 0 và bỏ trống 7/8 làn ALU còn lại — mất ngay 87.5% sức mạnh tính toán của CPU!",
      en: "Scalar code occupies only Lane 0, leaving 7 of 8 ALU lanes dark—forfeiting 87.5% of single-core compute!"
    },
    specs: [
      [{ vi: "AVX2 (256-bit YMM)", en: "AVX2 (256-bit YMM)" }, "8 × FP32 hoặc 4 × FP64 / lệnh"],
      [{ vi: "AVX-512 (512-bit ZMM)", en: "AVX-512 (512-bit ZMM)" }, "16 × FP32 hoặc 8 × FP64 / lệnh"],
      [{ vi: "Kiểm tra vector hóa", en: "Verify Vectorization" }, "-fopt-info-vec-optimized"]
    ],
    fact: {
      vi: "Kết hợp 16 nhân vật lý × 2 đơn vị FMA × 8 làn AVX2 = 256 phép tính dấu phẩy động trong đúng MỘT chu kỳ xung nhịp!",
      en: "16 physical cores × 2 FMA units × 8 AVX2 lanes = 256 floating-point operations completed every SINGLE clock cycle!"
    }
  },

  "openmp-threads": {
    id: "openmp-threads", level: 4, parent: "cpu-multicore", scene: "openmp",
    children: [],
    rel: ["cpu-multicore", "simd-alu", "numa-memory"],
    chapters: ["02", "04", "05"],
    title: { vi: "OpenMP Fork–Join & Work Stealing", en: "OpenMP Fork–Join & Work Stealing" },
    lead: {
      vi: "Chia vòng lặp bằng schedule(static/dynamic/guided), triệt tiêu Data Race bằng reduction và cân bằng tải đệ quy bằng Work Stealing.",
      en: "Partition loops with static/dynamic/guided schedules, eliminate races via reduction, and balance irregular trees with Work Stealing."
    },
    what: {
      vi: "OpenMP quản lý đội luồng theo mô hình Fork–Join: tạo/đánh thức luồng tại #pragma omp parallel, chia công việc qua vòng lặp hoặc hàng đợi Task, rồi đồng bộ tại Barrier cuối khối.",
      en: "OpenMP manages a thread team in Fork–Join regions, distributing loops or recursive tasks across cores before joining at an implicit barrier."
    },
    how: {
      vi: "Với bài toán đệ quy (Quicksort, Mergesort), mỗi nhân giữ một hàng đợi deque riêng (đẩy/lấy LIFO cục bộ không cần khóa); nhân nào rảnh sẽ đánh cắp (steal) tác vụ lớn nhất ở đầu FIFO của nhân đang bận.",
      en: "For recursive tasks, each core pops LIFO from its private deque lock-free; idle cores steal large coarse tasks from the FIFO top of busy cores."
    },
    why: {
      vi: "Giúp cân bằng tải tự động cho các bài toán bất quy tắc (đồ thị, cây, Mandelbrot) với chi phí điều phối cực thấp.",
      en: "Automatically balances irregular workloads (graphs, trees, Mandelbrot) with minimal synchronization overhead."
    },
    specs: [
      [{ vi: "Phạm vi an toàn", en: "Safe Scoping" }, "Luôn dùng default(none)"],
      [{ vi: "Gộp kết quả an toàn", en: "Race-Free Combine" }, "reduction(+:sum)"],
      [{ vi: "Ngưỡng cắt đệ quy", en: "Task Cutoff" }, "if (n > 4096) tránh nổ số Task"]
    ],
    fact: {
      vi: "Nếu bạn quên đặt ngưỡng cắt cutoff khi dùng #pragma omp task cho Fibonacci hay Mergesort, hàng triệu task siêu nhỏ sẽ làm chương trình chạy chậm hơn bản tuần tự 50×!",
      en: "Omitting a cutoff threshold in #pragma omp task spawns millions of tiny tasks, running 50× slower than serial code!"
    }
  },

  "gpu-device": {
    id: "gpu-device", level: 3, parent: "node", scene: "gpu",
    children: ["gpu-sm", "gpu-hbm", "tensor-cores"],
    rel: ["node", "gpu-sm", "gpu-hbm", "tensor-cores", "pcie-nvlink"],
    chapters: ["06", "07", "08"],
    title: { vi: "Kiến trúc GPU: Grid, SM & Bộ nhớ HBM3", en: "GPU Architecture: Grid, SMs & HBM3" },
    lead: {
      vi: "Hàng trăm bộ xử lý đa luồng (SM) kết nối L2 Cache và HBM3 tốc độ 3.35 TB/s — ẩn độ trễ bộ nhớ bằng hàng trăm nghìn luồng đồng thời.",
      en: "Over a hundred Streaming Multiprocessors (SMs) backed by L2 and 3.35 TB/s HBM3—hiding latency with hundreds of thousands of threads."
    },
    what: {
      vi: "GPU đánh đổi kích thước bộ nhớ đệm và mạch dự đoán nhánh để nhồi 80–144 SM lên đế silicon. Khi khởi chạy kernel<<<grid, block>>>, phần cứng GigaThread Engine tự phân phối các Thread Block lên các SM còn trống.",
      en: "GPUs trade large caches and branch predictors for 80–144 SMs. On kernel<<<grid, block>>> launch, the GigaThread Engine schedules Thread Blocks dynamically onto available SMs."
    },
    how: {
      vi: "Mỗi Thread Block sống trọn đời trên 1 SM duy nhất, chia sẻ Shared Memory tốc độ cao và đồng bộ bằng __syncthreads(). Các Block độc lập nhau nên cùng 1 mã CUDA tự động mở rộng từ GPU laptop lên siêu GPU H100/B200.",
      en: "Each Thread Block executes on one SM, sharing on-chip Shared Memory via __syncthreads(). Block independence delivers transparent scaling across GPU generations."
    },
    why: {
      vi: "Mọi đột phá AI hiện đại (Transformer, FlashAttention, Diffusion) và mô phỏng khoa học đều vận hành trên kiến trúc SIMT + HBM này.",
      en: "Modern AI (Transformers, FlashAttention, Diffusion) and scientific simulation rely directly on this SIMT + HBM architecture."
    },
    specs: [
      [{ vi: "Số SM (H100 / A100)", en: "SM Count (H100 / A100)" }, "132 SM / 108 SM"],
      [{ vi: "Băng thông HBM3", en: "HBM3 Bandwidth" }, "3,350 GB/s (~15× DDR5)"],
      [{ vi: "Chuyển ngữ cảnh Warp", en: "Warp Context Switch" }, "0 chu kỳ (tập thanh ghi 65,536 × 32b/SM)"]
    ],
    fact: {
      vi: "Theo Định luật Little, để bão hòa 2 TB/s băng thông HBM với độ trễ 300 ns, GPU cần giữ tới 600 KB dữ liệu đang bay đồng thời — lý do bạn phải khởi chạy hàng chục nghìn luồng!",
      en: "By Little's Law, saturating 2 TB/s HBM at 300 ns latency requires 600 KB of memory requests in flight—explaining why GPUs thrive on tens of thousands of threads!"
    }
  },

  "gpu-sm": {
    id: "gpu-sm", level: 4, parent: "gpu-device", scene: "sm",
    children: [],
    rel: ["gpu-device", "gpu-hbm", "tensor-cores"],
    chapters: ["06", "07"],
    title: { vi: "Bên trong SM: Warp 32 Luồng & Shared Memory 32 Bank", en: "Inside an SM: 32-Thread Warps & 32-Bank Shared Memory" },
    lead: {
      vi: "Đơn vị thực thi SIMT 32 luồng đồng nhịp, trao đổi thanh ghi không cần barrier (__shfl_down_sync) và mẹo đệm +1 diệt 32-way Bank Conflict.",
      en: "Lockstep 32-thread SIMT execution, barrier-free register shuffles (__shfl_down_sync), and +1 padding eliminating 32-way bank conflicts."
    },
    what: {
      vi: "Mỗi SM chứa 4 bộ lập lịch Warp, 65,536 thanh ghi 32-bit, các làn FP32/INT32, Tensor Cores và vùng SRAM lập trình được gọi là Shared Memory chia thành đúng 32 Bank rộng 4 byte.",
      en: "Each SM holds 4 warp schedulers, 65,536 32-bit registers, FP32/INT32 lanes, Tensor Cores, and programmer-managed Shared Memory split into 32 four-byte banks."
    },
    how: {
      vi: "Cả 32 luồng trong 1 Warp chạy chung lệnh (nếu rẽ nhánh khác nhau → Warp Divergence làm tuần tự hóa 2 nhánh). Trong Shared Memory, tile[32][33] dịch mỗi hàng thêm 1 bank để đọc cột không bao giờ đụng cùng bank!",
      en: "All 32 lanes in a warp share instructions (divergent branches serialize both paths). In Shared Memory, tile[32][33] shifts each row by 1 bank so column reads hit 32 distinct banks!"
    },
    why: {
      vi: "Ba kỹ thuật này — tránh Warp Divergence, đệm +1 Shared Memory và Warp Shuffle — tạo ra chênh lệch tốc độ 10–20× trong Reduction, Transpose và Tiled GEMM.",
      en: "Mastering Warp Divergence, +1 Shared Memory padding, and Warp Shuffles accounts for 10–20× speedups in Reduction, Transpose, and Tiled GEMM."
    },
    specs: [
      [{ vi: "Kích thước Warp", en: "Warp Size" }, "32 luồng cố định"],
      [{ vi: "Số Bank Shared Memory", en: "Shared Memory Banks" }, "32 banks × 4 byte (bank = word % 32)"],
      [{ vi: "Độ trễ Shared Mem vs HBM", en: "Shared Mem vs HBM" }, "~25 chu kỳ vs ~400 chu kỳ (16×)"]
    ],
    fact: {
      vi: "Khi cả 32 luồng trong 1 Warp đọc CÙNG một địa chỉ trong Shared Memory (như As[ty][k] ở Tiled GEMM), phần cứng kích hoạt Broadcast phục vụ trong đúng 1 chu kỳ — 0 bank conflict!",
      en: "When all 32 warp lanes read the EXACT same Shared Memory address (like As[ty][k] in Tiled GEMM), hardware broadcasts it in 1 cycle with zero bank conflicts!"
    }
  },

  "gpu-hbm": {
    id: "gpu-hbm", level: 4, parent: "gpu-device", scene: "coalescing",
    children: [],
    rel: ["gpu-device", "gpu-sm", "tensor-cores"],
    chapters: ["06", "07", "08"],
    title: { vi: "Global Memory Coalescing (Sector 32B)", en: "Global Memory Coalescing (32B Sectors)" },
    lead: {
      vi: "32 luồng đọc liền kề gộp thành 4 sector (100% băng thông) so với đọc nhảy bước sinh 32 sector (chỉ 12.5% băng thông!).",
      en: "32 contiguous warp loads merge into 4 sectors (100% bandwidth) vs. strided loads triggering 32 sectors (12.5% bandwidth!)."
    },
    what: {
      vi: "Bộ điều khiển bộ nhớ GPU phục vụ giao dịch từ L2/HBM theo từng sector 32 byte. Mọi địa chỉ mà 32 luồng trong cùng 1 Warp yêu cầu trong cùng chu kỳ sẽ được gom (coalesce) thành tập tối thiểu các sector.",
      en: "GPU memory controllers fetch HBM/L2 in 32-byte sectors, coalescing simultaneous requests from a 32-thread warp into the minimum set of sectors."
    },
    how: {
      vi: "Ánh xạ col = blockIdx.x * blockDim.x + threadIdx.x (để threadIdx.x chạy theo chiều liên tiếp của ma trận Row-Major) và dùng bố cục SoA thay vì AoS.",
      en: "Map col to threadIdx.x for Row-Major matrices and store structs in SoA layout so consecutive warp lanes access adjacent 4-byte addresses."
    },
    why: {
      vi: "Trên GPU, các bài toán Memory-Bound (SAXPY, Reduction, Softmax, Transpose) bị quyết định trực tiếp bởi hiệu suất Coalescing — lệch trục chỉ số có thể làm chậm kernel tới 8×!",
      en: "For memory-bound kernels (SAXPY, Reduction, Softmax, Transpose), swapping row/col thread indexing can immediately slow your GPU down by 8×!"
    },
    specs: [
      [{ vi: "Stride-1 (4 sectors)", en: "Stride-1 (4 sectors)" }, "128 B tải / 128 B dùng = 100%"],
      [{ vi: "Stride-2 (8 sectors)", en: "Stride-2 (8 sectors)" }, "256 B tải / 128 B dùng = 50%"],
      [{ vi: "Stride-32 (32 sectors)", en: "Stride-32 (32 sectors)" }, "1,024 B tải / 128 B dùng = 12.5%"]
    ],
    fact: {
      vi: "Đọc vector 128-bit bằng float4 (lệnh SASS LDG.E.128) giúp giảm 4× số lệnh phát hành và đẩy băng thông Reduction lên >90% đỉnh HBM!",
      en: "128-bit vectorized float4 loads (SASS LDG.E.128) cut load instruction issue by 4× and push Reduction kernels past 90% of peak HBM bandwidth!"
    }
  },

  "tensor-cores": {
    id: "tensor-cores", level: 4, parent: "gpu-device", scene: "tensor",
    children: [],
    rel: ["gpu-device", "gpu-sm", "ring-allreduce"],
    chapters: ["08", "10"],
    title: { vi: "Tensor Cores, Tiled GEMM & Triton Fusion", en: "Tensor Cores, Tiled GEMM & Triton Fusion" },
    lead: {
      vi: "Nhân ma trận phần cứng D = A×B + C ở tốc độ gần 1,000 TFLOP/s kết hợp hợp nhất Kernel (FlashAttention / Triton) để vượt trần HBM.",
      en: "Hardware matrix multiply-accumulate D = A×B + C at ~1,000 TFLOP/s paired with Kernel Fusion (FlashAttention / Triton) to beat HBM bottlenecks."
    },
    what: {
      vi: "Tensor Cores là các mạch nhân-cộng ma trận chuyên dụng trên mỗi SM, thực thi trọn vẹn khối 16×16×16 (FP16/BF16/FP8 tích lũy FP32) chỉ trong 1 lệnh cấp Warp (HMMA / wmma::mma_sync).",
      en: "Tensor Cores are dedicated matrix-math engines on every SM executing full 16×16×16 FP16/BF16/FP8 tiles in a single warp instruction (HMMA / wmma::mma_sync)."
    },
    how: {
      vi: "Tiled GEMM nạp từng khối con vào Shared Memory để tăng Cường độ số học (AI) từ 0.25 lên 8.0+ FLOP/byte; OpenAI Triton nâng lập trình lên mức khối (Block-level) và tự sinh mã Coalescing + Tensor Core + Kernel Fusion.",
      en: "Tiled GEMM stages tiles in Shared Memory to lift Arithmetic Intensity from 0.25 to 8.0+ FLOP/B; OpenAI Triton automates coalescing, tiling, Tensor Core emission, and Kernel Fusion."
    },
    why: {
      vi: "Tensor Cores nhanh hơn nhân FP32 thường 8–16×, còn Kernel Fusion (như FlashAttention giữ ma trận điểm trên SRAM) cắt giảm 50–90% lưu lượng HBM thừa!",
      en: "Tensor Cores deliver 8–16× higher FLOP/s than FP32 cores, while Kernel Fusion (like FlashAttention on SRAM) cuts redundant HBM traffic by 50–90%!"
    },
    specs: [
      [{ vi: "H100 FP32 vs BF16 Tensor", en: "H100 FP32 vs BF16 Tensor" }, "67 TFLOP/s vs 989 TFLOP/s (~15×)"],
      [{ vi: "Tiled GEMM (TILE=32)", en: "Tiled GEMM (TILE=32)" }, "Giảm 32× lượt đọc HBM"],
      [{ vi: "Công cụ Profiling", en: "Profiling Stack" }, "Nsight Compute (ncu) & cuobjdump --dump-sass"]
    ],
    fact: {
      vi: "FlashAttention đạt tốc độ nhanh gấp 2–4× mà KHÔNG hề giảm số phép tính — bí quyết duy nhất là giữ toàn bộ khối Attention trong SRAM Shared Memory thay vì ghi ma trận N×N ra HBM!",
      en: "FlashAttention runs 2–4× faster without doing fewer FLOPs—its entire breakthrough is keeping Attention tiles inside SRAM instead of materializing N×N matrices in HBM!"
    }
  }
};
