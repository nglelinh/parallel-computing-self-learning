/* Sơ đồ SVG phẳng (Inside-the-Computer style) & animation từng bước cho 14 cảnh song song */
window.EXPLORE_SCENES = {};

(function () {
  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }

  function makeClickable(parent, x, y, w, h, rx, fill, stroke, targetId, go, label, sub) {
    const g = el("g", { class: "clickable", tabindex: "0", role: "button", "aria-label": label });
    g.appendChild(el("rect", { x: x, y: y, width: w, height: h, rx: rx || 12, fill: fill, stroke: stroke, "stroke-width": "2" }));
    if (label) {
      g.appendChild(el("text", { x: x + w / 2, y: y + (sub ? h / 2 - 4 : h / 2 + 5), "text-anchor": "middle", fill: fill === "#1e293b" || fill === "#0f5132" ? "#f8fafc" : "#0f172a", "font-size": "15", "font-weight": "700" }, label));
    }
    if (sub) {
      g.appendChild(el("text", { x: x + w / 2, y: y + h / 2 + 16, "text-anchor": "middle", fill: fill === "#1e293b" || fill === "#0f5132" ? "#cbd5e1" : "#475569", "font-size": "12", "font-family": "ui-monospace, monospace" }, sub));
    }
    if (targetId && go) {
      const pill = el("g", {});
      pill.appendChild(el("rect", { x: x + w - 28, y: y + 8, width: 20, height: 18, rx: 5, fill: "rgba(16,185,129,0.22)", stroke: "#10b981", "stroke-width": "1" }));
      pill.appendChild(el("text", { x: x + w - 18, y: y + 21, "text-anchor": "middle", fill: "#10b981", "font-size": "12", "font-weight": "700" }, "↗"));
      g.appendChild(pill);
      g.onclick = function () { go(targetId); };
      g.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(targetId); } };
    }
    parent.appendChild(g);
    return g;
  }

  function makeStepController(ctx, steps, onStep, ms) {
    let idx = -1, timer = null, slow = false;
    const baseMs = ms || 2200;
    const lang = ctx.lang;

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      updateBtns();
    }
    function show(i) {
      idx = i;
      if (idx < 0) {
        ctx.banner.hidden = true;
        onStep(-1, null);
      } else {
        const st = steps[idx];
        ctx.banner.hidden = false;
        const ch = st.ch || "01";
        ctx.badge.textContent = (lang === "en" ? "Step " : "Bước ") + (idx + 1) + "/" + steps.length + " · Ch." + ch + " ↗";
        ctx.badge.href = "../contents/" + lang + "/chapter" + ch + "/";
        ctx.stepText.textContent = st.title[lang] + ": " + st.desc[lang];
        onStep(idx, st);
      }
      updateBtns();
    }
    function next() { show((idx + 1) >= steps.length ? 0 : idx + 1); }
    function play() {
      if (timer) { stop(); return; }
      if (idx < 0 || idx >= steps.length - 1) show(0);
      timer = setInterval(function () {
        if (idx + 1 >= steps.length) stop();
        else show(idx + 1);
      }, slow ? baseMs * 1.7 : baseMs);
      updateBtns();
    }

    const left = document.createElement("div"); left.className = "ctrl-group";
    const btnPlay = document.createElement("button"); btnPlay.type = "button"; btnPlay.className = "btn btn-primary"; btnPlay.onclick = play;
    const btnStep = document.createElement("button"); btnStep.type = "button"; btnStep.className = "btn";
    btnStep.textContent = lang === "en" ? "Next step →" : "Bước tiếp →";
    btnStep.onclick = function () { stop(); next(); };
    const btnSlow = document.createElement("button"); btnSlow.type = "button"; btnSlow.className = "btn";
    btnSlow.onclick = function () { slow = !slow; updateBtns(); };
    const btnReset = document.createElement("button"); btnReset.type = "button"; btnReset.className = "btn btn-ghost";
    btnReset.textContent = lang === "en" ? "↺ Reset" : "↺ Đặt lại";
    btnReset.onclick = function () { stop(); show(-1); };

    left.append(btnPlay, btnStep, btnSlow, btnReset);
    const hint = document.createElement("span");
    hint.className = "ctrl-hint";
    hint.textContent = lang === "en" ? "Click any highlighted block with ↗ to zoom deeper" : "Bấm vào khối có dấu ↗ để phóng to sâu hơn";
    ctx.controls.append(left, hint);

    function updateBtns() {
      btnPlay.textContent = timer ? (lang === "en" ? "⏸ Pause" : "⏸ Tạm dừng") : (lang === "en" ? "▶ Animate flow" : "▶ Chạy luồng dữ liệu");
      btnSlow.textContent = slow ? (lang === "en" ? "Speed: 0.6×" : "Tốc độ: 0.6×") : (lang === "en" ? "Speed: 1×" : "Tốc độ: 1×");
    }
    updateBtns();
    return function () { stop(); };
  }

  function highlightGroup(groups, activeList) {
    Object.keys(groups).forEach(function (k) {
      const g = groups[k];
      if (!g) return;
      const on = activeList && activeList.indexOf(k) >= 0;
      g.style.opacity = (!activeList || on) ? "1" : "0.38";
      g.style.filter = on ? "drop-shadow(0 0 10px rgba(16,185,129,0.55))" : "none";
    });
  }

  // 1. CLUSTER (Level 1)
  window.EXPLORE_SCENES.cluster = function (ctx) {
    const svg = ctx.svg, L = ctx.lang;
    svg.appendChild(el("rect", { x: 24, y: 24, width: 912, height: 572, rx: 18, fill: "#f4f8fa", stroke: "#94a3b8", "stroke-width": "2" }));
    svg.appendChild(el("text", { x: 48, y: 58, fill: "#0f172a", "font-size": "18", "font-weight": "800" },
      L === "en" ? "Level 1 · Supercomputer / Distributed AI Cluster (4 Nodes)" : "Cấp 1 · Cụm Siêu máy tính & AI Phân tán (4 Nút)"));

    const groups = {};
    // Top InfiniBand Switch
    groups.ib = makeClickable(svg, 220, 82, 520, 74, 12, "#0f5132", "#0a3622", "interconnect", ctx.go,
      "InfiniBand NDR Switch (400 Gbps RDMA)", L === "en" ? "α ≈ 1.5 µs · GPUDirect RDMA · MPI Collectives" : "α ≈ 1.5 µs · GPUDirect RDMA · Phép tập thể MPI");

    // 4 Compute Nodes
    for (let i = 0; i < 4; i++) {
      const nx = 48 + i * 222;
      svg.appendChild(el("line", { x1: nx + 98, y1: 156, x2: nx + 98, y2: 210, stroke: "#10b981", "stroke-width": "3", "stroke-dasharray": "6 4" }));
      groups["n" + i] = makeClickable(svg, nx, 210, 196, 178, 14, "#ffffff", "#64748b", "node", ctx.go, "", "");
      const g = groups["n" + i];
      g.appendChild(el("text", { x: nx + 16, y: 236, fill: "#0f172a", "font-size": "14", "font-weight": "700" }, "Compute Node " + i));
      g.appendChild(el("rect", { x: nx + 16, y: 248, width: 164, height: 48, rx: 8, fill: "#e2e8f0", stroke: "#64748b" }));
      g.appendChild(el("text", { x: nx + 98, y: 277, "text-anchor": "middle", fill: "#0f172a", "font-size": "12.5", "font-weight": "700" }, "2× CPU NUMA + DDR5"));
      g.appendChild(el("rect", { x: nx + 16, y: 306, width: 164, height: 64, rx: 8, fill: "#1e293b", stroke: "#334155" }));
      g.appendChild(el("text", { x: nx + 98, y: 334, "text-anchor": "middle", fill: "#34d399", "font-size": "13", "font-weight": "700" }, "4–8× GPU (HBM3)"));
      g.appendChild(el("text", { x: nx + 98, y: 354, "text-anchor": "middle", fill: "#cbd5e1", "font-size": "11", "font-family": "monospace" }, "MPI Rank " + i));
    }

    // Ring-AllReduce logical overlay bar
    groups.ring = makeClickable(svg, 48, 428, 864, 68, 12, "#ecfdf5", "#10b981", "ring-allreduce", ctx.go,
      L === "en" ? "Logical Ring-AllReduce (NCCL) · Node 0 → 1 → 2 → 3 → 0" : "Vòng logic Ring-AllReduce (NCCL) · Nút 0 → 1 → 2 → 3 → 0",
      "Reduce-Scatter + AllGather · Traffic = 2·((P−1)/P)·N < 2N");

    // Storage
    groups.fs = el("g", {});
    groups.fs.appendChild(el("rect", { x: 48, y: 516, width: 864, height: 58, rx: 10, fill: "#e2e8f0", stroke: "#94a3b8", "stroke-width": "1.5" }));
    groups.fs.appendChild(el("text", { x: 480, y: 550, "text-anchor": "middle", fill: "#334155", "font-size": "14", "font-weight": "700" },
      L === "en" ? "Parallel Filesystem (Lustre / GPFS / Object Storage) · Shared Datasets & Checkpoints" : "Hệ thống tệp song song (Lustre / GPFS) · Tập dữ liệu & Checkpoint dùng chung"));
    svg.appendChild(groups.fs);

    const steps = [
      { ch: "09", active: ["fs", "n0"], title: { vi: "1. Đọc & chia dữ liệu", en: "1. Load & Partition" }, desc: { vi: "Tiến trình gốc (Rank 0) đọc dữ liệu từ hệ thống tệp song song hoặc mỗi nút tự đọc mảnh của mình.", en: "Rank 0 reads data or each rank reads its own shard from parallel storage." } },
      { ch: "09", active: ["ib", "n0", "n1", "n2", "n3"], title: { vi: "2. MPI_Bcast / Scatter", en: "2. MPI_Bcast / Scatter" }, desc: { vi: "Phát tán tham số khởi tạo qua InfiniBand theo cây nhị phân trong O(log P) bước.", en: "Broadcast initial parameters across InfiniBand in O(log P) binomial-tree steps." } },
      { ch: "06", active: ["n0", "n1", "n2", "n3"], title: { vi: "3. Tính toán cục bộ trên CPU/GPU", en: "3. Local CPU/GPU Compute" }, desc: { vi: "Cả 4 nút tính song song độc lập trên dữ liệu cục bộ (OpenMP + CUDA Tensor Cores).", en: "All 4 nodes compute independently on local shards (OpenMP + CUDA Tensor Cores)." } },
      { ch: "10", active: ["ring", "ib", "n0", "n1", "n2", "n3"], title: { vi: "4. Đồng bộ Ring-AllReduce", en: "4. Ring-AllReduce Sync" }, desc: { vi: "Trao đổi gradient theo vòng tròn (Reduce-Scatter + AllGather) đạt băng thông tối ưu < 2N.", en: "Synchronize gradients around the logical ring with < 2N traffic per GPU." } }
    ];
    return makeStepController(ctx, steps, function (i, st) { highlightGroup(groups, st ? st.active : null); });
  };

  // 2. NODE (Level 2)
  window.EXPLORE_SCENES.node = function (ctx) {
    const svg = ctx.svg, L = ctx.lang;
    svg.appendChild(el("rect", { x: 24, y: 24, width: 912, height: 572, rx: 18, fill: "#0f5132", stroke: "#0a3622", "stroke-width": "2.5" }));
    svg.appendChild(el("text", { x: 48, y: 58, fill: "#ecfdf5", "font-size": "18", "font-weight": "800" },
      L === "en" ? "Level 2 · Dual-Socket NUMA Server Motherboard + GPU Accelerator" : "Cấp 2 · Bo mạch chủ Máy chủ 2-Socket NUMA + GPU Tăng tốc"));

    const groups = {};
    groups.cpu0 = makeClickable(svg, 56, 92, 260, 150, 14, "#1e293b", "#64748b", "cpu-multicore", ctx.go,
      "CPU Socket 0 (NUMA 0)", "32–64 Cores · L1/L2/L3 · AVX2");
    groups.cpu1 = makeClickable(svg, 384, 92, 260, 150, 14, "#1e293b", "#64748b", "cpu-multicore", ctx.go,
      "CPU Socket 1 (NUMA 1)", "32–64 Cores · L1/L2/L3 · AVX2");

    // UPI link
    svg.appendChild(el("line", { x1: 316, y1: 166, x2: 384, y2: 166, stroke: "#fbbf24", "stroke-width": "5", "stroke-dasharray": "8 4" }));
    svg.appendChild(el("text", { x: 350, y: 152, "text-anchor": "middle", fill: "#fde047", "font-size": "11", "font-weight": "700" }, "UPI / IF"));

    // NUMA RAM
    groups.ram = makeClickable(svg, 56, 278, 588, 92, 12, "#ffffff", "#94a3b8", "numa-memory", ctx.go,
      L === "en" ? "NUMA Local DDR5 Banks (Socket 0 RAM ↔ Socket 1 RAM)" : "Bộ nhớ DDR5 Cục bộ theo Socket (NUMA 0 ↔ NUMA 1)",
      "Local ~80 ns vs Remote ~160 ns · First-Touch Policy");

    // PCIe / NVLink Switch
    groups.pcie = makeClickable(svg, 56, 404, 588, 72, 12, "#fef3c7", "#d97706", "pcie-nvlink", ctx.go,
      "PCIe Gen5 x16 (~64 GB/s) & CUDA Streams DMA Engine",
      L === "en" ? "Pinned Host Memory (cudaMallocHost) · Overlapped H2D/Kernel/D2H" : "Pinned Memory (cudaMallocHost) · Chồng lấn H2D/Kernel/D2H");

    // GPU Accelerator Card on Right
    groups.gpu = makeClickable(svg, 676, 92, 232, 384, 16, "#1e293b", "#10b981", "gpu-device", ctx.go,
      "GPU Accelerator", "132 SMs · 80GB HBM3\n3.35 TB/s · NVLink 900GB/s");

    // Bottom info strip
    svg.appendChild(el("rect", { x: 56, y: 506, width: 852, height: 60, rx: 10, fill: "rgba(255,255,255,0.12)", stroke: "#34d399" }));
    svg.appendChild(el("text", { x: 482, y: 541, "text-anchor": "middle", fill: "#ecfdf5", "font-size": "13.5", "font-weight": "600" },
      L === "en" ? "Golden Rule: Keep OpenMP data NUMA-local (First-Touch) & minimize CPU↔GPU PCIe transfers!" : "Nguyên tắc vàng: Giữ dữ liệu OpenMP cục bộ NUMA (First-Touch) & hạn chế truyền qua lại PCIe!"));

    const steps = [
      { ch: "03", active: ["cpu0", "cpu1", "ram"], title: { vi: "1. Phân bổ NUMA First-Touch", en: "1. NUMA First-Touch" }, desc: { vi: "Khởi tạo song song bằng OpenMP để dữ liệu Socket 0 nằm ở RAM 0 và Socket 1 nằm ở RAM 1 (~80 ns).", en: "Initialize arrays in parallel so each socket owns local DRAM (~80 ns vs ~160 ns remote)." } },
      { ch: "06", active: ["ram", "pcie", "gpu"], title: { vi: "2. Truyền DMA Pinned H2D", en: "2. Pinned DMA H2D" }, desc: { vi: "Đẩy tensor từ Pinned RAM qua PCIe Gen5 vào HBM3 GPU bằng cudaMemcpyAsync.", en: "Stream tensors from Pinned Host RAM across PCIe Gen5 into GPU HBM3 via cudaMemcpyAsync." } },
      { ch: "08", active: ["gpu"], title: { vi: "3. Tăng tốc trên 132 SM GPU", en: "3. GPU 132-SM Compute" }, desc: { vi: "Hàng trăm nghìn luồng CUDA + Tensor Cores khai thác 3.35 TB/s băng thông HBM3.", en: "Hundreds of thousands of CUDA threads & Tensor Cores saturate 3.35 TB/s HBM3." } }
    ];
    return makeStepController(ctx, steps, function (i, st) { highlightGroup(groups, st ? st.active : null); });
  };

  // 3. CPU MULTICORE (Level 3)
  window.EXPLORE_SCENES.cpu = function (ctx) {
    const svg = ctx.svg, L = ctx.lang;
    svg.appendChild(el("rect", { x: 24, y: 24, width: 912, height: 572, rx: 18, fill: "#f4f8fa", stroke: "#94a3b8", "stroke-width": "2" }));
    svg.appendChild(el("text", { x: 48, y: 58, fill: "#0f172a", "font-size": "18", "font-weight": "800" },
      L === "en" ? "Level 3 · Multi-Core CPU Silicon Die (4 Cores + MESI Ring + L3)" : "Cấp 3 · Đế Silicon CPU Đa nhân (4 Nhân + Vòng đồng bộ MESI + L3)"));

    const groups = {};
    for (let c = 0; c < 4; c++) {
      const cx = 48 + c * 222;
      groups["c" + c] = makeClickable(svg, cx, 88, 198, 210, 14, "#1e293b", "#475569", c % 2 === 0 ? "simd-alu" : "openmp-threads", ctx.go, "", "");
      const g = groups["c" + c];
      g.appendChild(el("text", { x: cx + 16, y: 116, fill: "#f8fafc", "font-size": "15", "font-weight": "700" }, "Core " + c));
      g.appendChild(el("rect", { x: cx + 14, y: 128, width: 170, height: 54, rx: 8, fill: "#0f5132", stroke: "#34d399" }));
      g.appendChild(el("text", { x: cx + 99, y: 152, "text-anchor": "middle", fill: "#ecfdf5", "font-size": "12", "font-weight": "700" }, "AVX2 SIMD ALU"));
      g.appendChild(el("text", { x: cx + 99, y: 170, "text-anchor": "middle", fill: "#a7f3d0", "font-size": "10.5", "font-family": "monospace" }, "8× FP32 Lanes"));
      g.appendChild(el("rect", { x: cx + 14, y: 194, width: 170, height: 86, rx: 8, fill: "#334155", stroke: "#94a3b8" }));
      g.appendChild(el("text", { x: cx + 99, y: 222, "text-anchor": "middle", fill: "#f8fafc", "font-size": "12.5", "font-weight": "700" }, "Private L1 (32KB) + L2"));
      g.appendChild(el("text", { x: cx + 99, y: 244, "text-anchor": "middle", fill: "#fde047", "font-size": "11", "font-family": "monospace" }, "MESI: M / E / S / I"));
      g.appendChild(el("text", { x: cx + 99, y: 266, "text-anchor": "middle", fill: "#cbd5e1", "font-size": "10.5" }, "~1–4 ns hit"));
      svg.appendChild(el("line", { x1: cx + 99, y1: 298, x2: cx + 99, y2: 344, stroke: "#10b981", "stroke-width": "3" }));
    }

    groups.mesi = makeClickable(svg, 48, 344, 864, 78, 12, "#fef3c7", "#d97706", "cache-mesi", ctx.go,
      L === "en" ? "MESI Cache Coherence Ring Bus (64-Byte Cache Lines)" : "Bus Vòng Đồng bộ Cache MESI (Đơn vị Cache Line 64 Byte)",
      "RFO / Invalidate (~45 ns) · Fix False Sharing with alignas(64)");

    groups.l3 = makeClickable(svg, 48, 444, 420, 122, 12, "#ffffff", "#64748b", "cache-mesi", ctx.go,
      "Shared L3 Cache (32–256 MB)", "~14 ns · Shared by all cores on Socket");

    groups.omp = makeClickable(svg, 492, 444, 420, 122, 12, "#ecfdf5", "#10b981", "openmp-threads", ctx.go,
      "OpenMP / std::thread Work Stealing", "Fork-Join · schedule(static/dynamic) · reduction");

    const steps = [
      { ch: "05", active: ["omp", "c0", "c1", "c2", "c3"], title: { vi: "1. Chia luồng OpenMP", en: "1. OpenMP Fork" }, desc: { vi: "Đội 4 luồng được ghim lên 4 nhân vật lý (OMP_PROC_BIND=cores).", en: "4 threads pinned to 4 physical cores via OMP_PROC_BIND=cores." } },
      { ch: "05", active: ["c0", "c1", "c2", "c3"], title: { vi: "2. Chạy SIMD AVX2 nội nhân", en: "2. Intra-Core SIMD AVX2" }, desc: { vi: "Mỗi nhân tính 8 số float cùng lúc trên thanh ghi YMM 256-bit.", en: "Each core computes 8 floats per cycle on 256-bit YMM registers." } },
      { ch: "03", active: ["mesi", "c0", "c1"], title: { vi: "3. Bẫy False Sharing trên Bus MESI", en: "3. MESI False Sharing Trap" }, desc: { vi: "Nếu Core 0 và Core 1 ghi sát nhau trong 64B, Bus MESI liên tục gửi RFO hủy cache (+45 ns)!", en: "Writing adjacent counters in the same 64B line triggers 45 ns MESI RFO invalidations!" } }
    ];
    return makeStepController(ctx, steps, function (i, st) { highlightGroup(groups, st ? st.active : null); });
  };

  // 4. GPU DEVICE (Level 3)
  window.EXPLORE_SCENES.gpu = function (ctx) {
    const svg = ctx.svg, L = ctx.lang;
    svg.appendChild(el("rect", { x: 24, y: 24, width: 912, height: 572, rx: 18, fill: "#1e293b", stroke: "#334155", "stroke-width": "2" }));
    svg.appendChild(el("text", { x: 48, y: 58, fill: "#f8fafc", "font-size": "18", "font-weight": "800" },
      L === "en" ? "Level 3 · GPU Die: GigaThread Scheduler, Streaming Multiprocessors & HBM3" : "Cấp 3 · Đế Silicon GPU: Bộ lập lịch Grid, Các SM & Bộ nhớ HBM3"));

    const groups = {};
    groups.sched = el("g", {});
    groups.sched.appendChild(el("rect", { x: 48, y: 80, width: 864, height: 54, rx: 10, fill: "#0f5132", stroke: "#34d399" }));
    groups.sched.appendChild(el("text", { x: 480, y: 113, "text-anchor": "middle", fill: "#ecfdf5", "font-size": "14.5", "font-weight": "700" },
      "GigaThread Engine: kernel<<<Grid, Block>>> → Assigns Independent Blocks to SMs"));
    svg.appendChild(groups.sched);

    // 4 SMs
    for (let s = 0; s < 4; s++) {
      const sx = 48 + s * 222;
      groups["sm" + s] = makeClickable(svg, sx, 156, 198, 212, 14, "#0f172a", "#34d399", s === 3 ? "tensor-cores" : "gpu-sm", ctx.go, "", "");
      const g = groups["sm" + s];
      g.appendChild(el("text", { x: sx + 14, y: 184, fill: "#34d399", "font-size": "15", "font-weight": "700" }, "SM #" + s));
      g.appendChild(el("rect", { x: sx + 14, y: 196, width: 170, height: 42, rx: 7, fill: "#1e3a8a", stroke: "#60a5fa" }));
      g.appendChild(el("text", { x: sx + 99, y: 222, "text-anchor": "middle", fill: "#eff6ff", "font-size": "12", "font-weight": "700" }, "4× Warp Schedulers (32T)"));
      g.appendChild(el("rect", { x: sx + 14, y: 248, width: 170, height: 46, rx: 7, fill: "#14532d", stroke: "#4ade80" }));
      g.appendChild(el("text", { x: sx + 99, y: 276, "text-anchor": "middle", fill: "#ecfdf5", "font-size": "12", "font-weight": "700" }, "FP32 + Tensor Cores"));
      g.appendChild(el("rect", { x: sx + 14, y: 304, width: 170, height: 48, rx: 7, fill: "#78350f", stroke: "#fbbf24" }));
      g.appendChild(el("text", { x: sx + 99, y: 332, "text-anchor": "middle", fill: "#fef3c7", "font-size": "11.5", "font-weight": "700" }, "Shared Mem (32 Banks)"));
    }

    groups.l2 = makeClickable(svg, 48, 396, 864, 68, 12, "#334155", "#94a3b8", "gpu-hbm", ctx.go,
      "Unified L2 Cache (40–50 MB) · 32-Byte Coalescing Sectors",
      "Coalesced Stride-1 = 4 sectors (100%) vs Strided = 32 sectors (12.5%)");

    groups.hbm = makeClickable(svg, 48, 484, 864, 86, 12, "#ecfdf5", "#10b981", "gpu-hbm", ctx.go,
      "HBM3 Global Memory (80 GB · 3,350 GB/s · ~400 cycles)",
      L === "en" ? "Click to explore 32-Byte Memory Coalescing & Tiled GEMM" : "Bấm để khám phá Memory Coalescing (Sector 32B) & Tiled GEMM");

    const steps = [
      { ch: "06", active: ["sched", "sm0", "sm1", "sm2", "sm3"], title: { vi: "1. Phân phối Thread Block lên SM", en: "1. Block Scheduling" }, desc: { vi: "GigaThread Engine gán các Block độc lập lên 80–132 SM để tự động mở rộng phần cứng.", en: "GigaThread dispatches independent blocks across 80–132 SMs transparently." } },
      { ch: "06", active: ["sm0", "l2", "hbm"], title: { vi: "2. Ẩn độ trễ HBM (0 chu kỳ đổi Warp)", en: "2. Zero-Cycle Latency Hiding" }, desc: { vi: "Khi Warp 0 chờ HBM (~400 chu kỳ), SM lập tức chuyển sang Warp 1 đang có dữ liệu sẵn trong thanh ghi!", en: "While Warp 0 waits 400 cycles on HBM, the SM instantly runs Warp 1 with 0-cycle switch cost!" } },
      { ch: "08", active: ["sm3", "l2"], title: { vi: "3. Tái sử dụng trên Shared Mem & Tensor Cores", en: "3. Shared Mem & Tensor Cores" }, desc: { vi: "Tiled GEMM nạp khối con vào SRAM 32 Bank và nhân ma trận bằng Tensor Cores (~989 TFLOP/s).", en: "Tiled GEMM caches tiles in 32-bank SRAM and executes matrix math on Tensor Cores (~989 TFLOP/s)." } }
    ];
    return makeStepController(ctx, steps, function (i, st) { highlightGroup(groups, st ? st.active : null); });
  };

  // Generic rich diagram helper for Level 4 & Leaf scenes
  function buildConceptScene(ctx, cfg) {
    const svg = ctx.svg, L = ctx.lang;
    svg.appendChild(el("rect", { x: 24, y: 24, width: 912, height: 572, rx: 18, fill: "#f4f8fa", stroke: "#94a3b8", "stroke-width": "2" }));
    svg.appendChild(el("text", { x: 48, y: 58, fill: "#0f172a", "font-size": "18", "font-weight": "800" }, cfg.heading[L]));

    const groups = {};
    cfg.boxes.forEach(function (b) {
      groups[b.id] = makeClickable(svg, b.x, b.y, b.w, b.h, 12, b.fill, b.stroke, b.zoom || null, ctx.go,
        typeof b.title === "object" ? b.title[L] : b.title,
        typeof b.sub === "object" ? b.sub[L] : b.sub);
    });
    (cfg.arrows || []).forEach(function (a) {
      svg.appendChild(el("line", { x1: a[0], y1: a[1], x2: a[2], y2: a[3], stroke: a[4] || "#10b981", "stroke-width": "3.5", "stroke-dasharray": a[5] || "none" }));
    });
    if (cfg.footer) {
      svg.appendChild(el("rect", { x: 48, y: 516, width: 864, height: 56, rx: 10, fill: "#1e293b", stroke: "#334155" }));
      svg.appendChild(el("text", { x: 480, y: 550, "text-anchor": "middle", fill: "#34d399", "font-size": "14", "font-weight": "700", "font-family": "ui-monospace, monospace" }, cfg.footer[L]));
    }
    return makeStepController(ctx, cfg.steps, function (i, st) { highlightGroup(groups, st ? st.active : null); });
  }

  // 5. MESI & AoS vs SoA
  window.EXPLORE_SCENES.mesi = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 4 · Giao thức MESI (64B Cache Line) & Bố cục AoS vs SoA", en: "Level 4 · MESI 64B Cache Line Coherence & AoS vs. SoA" },
      boxes: [
        { id: "bad", x: 48, y: 92, w: 416, h: 186, fill: "#fee2e2", stroke: "#dc2626", title: { vi: "BẪY: Packed False Sharing / AoS", en: "TRAP: Packed False Sharing / AoS" }, sub: { vi: "c[0..3] chung 1 dòng 0x1000 → RFO +45 ns\nAoS {x,y,z,m} chỉ dùng 25% Cache Line!", en: "c[0..3] share line 0x1000 → 45 ns RFO!\nAoS {x,y,z,m} uses only 25% of 64B line!" } },
        { id: "good", x: 496, y: 92, w: 416, h: 186, fill: "#ecfdf5", stroke: "#10b981", title: { vi: "TỐI ƯU: alignas(64) / SoA", en: "OPTIMAL: alignas(64) / SoA" }, sub: { vi: "Mỗi nhân giữ 1 dòng M riêng (+2 ns L1 hit)\nSoA mass[0..7] dùng 100% Cache Line!", en: "Private M state per core (+2 ns L1 hit)\nSoA mass[0..7] uses 100% of 64B line!" } },
        { id: "m", x: 48, y: 316, w: 204, h: 168, fill: "#1e293b", stroke: "#10b981", title: "M · Modified", sub: { vi: "Độc quyền, đã sửa\nKhác RAM chính", en: "Exclusive & dirty\nDiffers from RAM" } },
        { id: "e", x: 268, y: 316, w: 204, h: 168, fill: "#1e293b", stroke: "#38bdf8", title: "E · Exclusive", sub: { vi: "Độc quyền, sạch\nGhi ngay thành M", en: "Exclusive & clean\nSilent upgrade → M" } },
        { id: "s", x: 488, y: 316, w: 204, h: 168, fill: "#1e293b", stroke: "#fbbf24", title: "S · Shared", sub: { vi: "Nhiều nhân đọc\nGhi phải gửi RFO!", en: "Read-only copies\nWrite needs RFO!" } },
        { id: "i", x: 708, y: 316, w: 204, h: 168, fill: "#7f1d1d", stroke: "#f87171", title: "I · Invalid", sub: { vi: "Bị hủy bởi nhân khác\nChắc chắn Cache Miss", en: "Invalidated copy\nGuaranteed Miss" } }
      ],
      footer: { vi: "struct alignas(64) Counter { long val; };  // Triệt tiêu 100% False Sharing!", en: "struct alignas(64) Counter { long val; };  // Zero False Sharing!" },
      steps: [
        { ch: "03", active: ["bad", "s", "i"], title: { vi: "1. Xung đột False Sharing", en: "1. False Sharing Storm" }, desc: { vi: "Ghi vào cùng Cache Line 64B đẩy nhân khác từ M/S sang I (+45 ns mỗi bước).", en: "Writing the same 64B line forces peer cores from M/S to I (+45 ns each)." } },
        { ch: "03", active: ["good", "m", "e"], title: { vi: "2. Tách dòng bằng alignas(64)", en: "2. Isolate with alignas(64)" }, desc: { vi: "Mỗi biến đếm ở dòng riêng nên giữ trạng thái M vĩnh viễn (+2 ns L1 hit).", en: "Each counter stays permanently in Modified (M) state (+2 ns L1 hit)." } }
      ]
    });
  };

  // 6. SIMD ALU
  window.EXPLORE_SCENES.simd = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 4 · Thanh ghi Vector SIMD AVX2 (256-bit YMM · 8 làn FP32)", en: "Level 4 · AVX2 SIMD Vector Unit (256-bit YMM · 8 FP32 Lanes)" },
      boxes: [
        { id: "scalar", x: 48, y: 92, w: 864, h: 150, fill: "#fee2e2", stroke: "#dc2626", title: { vi: "Vô hướng (Scalar): Chỉ dùng 1 / 8 làn ALU (Bỏ trống 87.5%!)", en: "Scalar Code: Only 1 / 8 ALU Lanes Active (87.5% Wasted!)" }, sub: "Lane 0: a*x[0]+y[0]  |  Lane 1..7: IDLE  |  64 instructions for 16 floats" },
        { id: "avx2", x: 48, y: 274, w: 864, h: 210, fill: "#0f5132", stroke: "#34d399", title: { vi: "SIMD AVX2 (vfmadd213ps): 8 / 8 làn FMA hoạt động đồng thời (100%!)", en: "SIMD AVX2 (vfmadd213ps): All 8 / 8 FMA Lanes Active (100%!)" }, sub: "ymm0[0..7] × ymm1[0..7] + ymm2[0..7]  →  8× fewer instructions!" }
      ],
      footer: { vi: "#pragma omp parallel for simd  // Đa nhân CPU × 8 làn AVX2 cùng lúc!", en: "#pragma omp parallel for simd  // Multi-core × 8-lane AVX2 simultaneously!" },
      steps: [
        { ch: "05", active: ["scalar"], title: { vi: "1. Lãng phí ở mã vô hướng", en: "1. Scalar Lane Waste" }, desc: { vi: "7/8 làn thanh ghi vector YMM ngồi chơi khi biên dịch thiếu tối ưu hoặc dữ liệu AoS.", en: "7 of 8 YMM lanes sit idle when loops fail to auto-vectorize." } },
        { ch: "05", active: ["avx2"], title: { vi: "2. Bật vector hóa AVX2", en: "2. Full AVX2 Vectorization" }, desc: { vi: "Dùng SoA + __restrict__ + -O3 -march=native để nạp 8 float trong 1 lệnh.", en: "Use SoA + __restrict__ + -O3 -march=native to compute 8 floats per instruction." } }
      ]
    });
  };

  // 7. OPENMP THREADS
  window.EXPLORE_SCENES.openmp = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 4 · OpenMP Fork–Join, Schedule & Work-Stealing Deque", en: "Level 4 · OpenMP Fork–Join, Schedules & Work-Stealing Deque" },
      boxes: [
        { id: "fork", x: 48, y: 92, w: 864, h: 112, fill: "#1e293b", stroke: "#38bdf8", title: "Fork–Join Region (#pragma omp parallel default(none))", sub: { vi: "Luồng Master tách thành đội P luồng → chạy song song → đồng bộ ở Barrier cuối", en: "Master forks P threads → parallel work → implicit barrier join" } },
        { id: "sched", x: 48, y: 234, w: 416, h: 248, fill: "#ffffff", stroke: "#64748b", title: "Loop Schedules & Reduction", sub: { vi: "static (0 overhead) · dynamic (tải lệch)\nguided (tam giác) · reduction(+:sum)", en: "static (0 overhead) · dynamic (irregular)\nguided (triangular) · reduction(+:sum)" } },
        { id: "steal", x: 496, y: 234, w: 416, h: 248, fill: "#ecfdf5", stroke: "#10b981", title: "Work Stealing (#pragma omp task)", sub: { vi: "Đẩy/lấy cục bộ LIFO (không khóa)\nNhân rảnh trộm FIFO từ đầu nhân bận!", en: "Local LIFO push/pop (lock-free)\nIdle core steals FIFO from busy peer!" } }
      ],
      footer: { vi: "if (n < 4096) std::sort(...);  // Luôn đặt ngưỡng cutoff cho OpenMP Tasks!", en: "if (n < 4096) std::sort(...);  // Always guard OpenMP Tasks with a cutoff!" },
      steps: [
        { ch: "05", active: ["fork", "sched"], title: { vi: "1. Chia vòng lặp & Reduction", en: "1. Loop Scheduling & Reduction" }, desc: { vi: "Chọn static cho mảng đều, guided/dynamic cho tải lệch và reduction để tránh Data Race.", en: "Use static for uniform loops, dynamic/guided for skew, and reduction for race-free sums." } },
        { ch: "02", active: ["steal"], title: { vi: "2. Cân bằng tải bằng Work Stealing", en: "2. Dynamic Work Stealing" }, desc: { vi: "Nhân xong việc trước tự động đánh cắp nhánh cây lớn nhất ở hàng đợi nhân khác.", en: "Idle workers steal coarse tasks from busy peers' deques automatically." } }
      ]
    });
  };

  // 8. GPU SM (WARP + 32 BANKS)
  window.EXPLORE_SCENES.sm = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 4 · Bên trong 1 SM GPU: Warp 32 Luồng & Shared Memory 32 Bank", en: "Level 4 · Inside a GPU SM: 32-Thread Warps & 32-Bank Shared Memory" },
      boxes: [
        { id: "warp", x: 48, y: 92, w: 416, h: 186, fill: "#1e293b", stroke: "#38bdf8", title: "SIMT Warp (32 Threads Lockstep)", sub: { vi: "Phân kỳ if/else trong Warp chạy tuần tự 2 nhánh\nGom nhánh theo warp_id = tid / 32!", en: "Intra-warp if/else serializes both branches\nAlign branches to warp_id = tid / 32!" } },
        { id: "shfl", x: 496, y: 92, w: 416, h: 186, fill: "#0f5132", stroke: "#34d399", title: "Warp Shuffle (__shfl_down_sync)", sub: { vi: "Trao đổi trực tiếp thanh ghi trong 1–2 chu kỳ\n0 Shared Memory · 0 __syncthreads()!", en: "Register-to-register in 1–2 cycles\n0 Shared Memory · 0 __syncthreads()!" } },
        { id: "banks", x: 48, y: 306, w: 864, h: 180, fill: "#fef3c7", stroke: "#d97706", title: { vi: "Shared Memory 32 Banks: tile[32][32] (32-way conflict) vs tile[32][33] (0 conflict!)", en: "32-Bank Shared Memory: tile[32][32] (32-way conflict) vs tile[32][33] (0 conflict!)" }, sub: "bank(r, c) = (33·r + c) mod 32 = (r + c) mod 32  →  32 distinct banks in 1 cycle!" }
      ],
      footer: { vi: "__shared__ float tile[32][33];  // Mẹo đệm +1 xóa sạch 32-way Bank Conflict!", en: "__shared__ float tile[32][33];  // +1 Padding eliminates 32-way Bank Conflicts!" },
      steps: [
        { ch: "06", active: ["warp"], title: { vi: "1. Tránh Warp Divergence", en: "1. Avoid Warp Divergence" }, desc: { vi: "Cả 32 luồng chung 1 lệnh; nhánh rẽ chẵn/lẻ làm giảm một nửa thông lượng.", en: "32 lockstep lanes serialize divergent branches." } },
        { ch: "06", active: ["banks"], title: { vi: "2. Xóa Bank Conflict bằng +1 Padding", en: "2. +1 Padding for 0 Bank Conflicts" }, desc: { vi: "Thêm 1 cột đệm vào tile[32][33] đưa tốc độ Transpose lên ~90% đỉnh HBM.", en: "Adding 1 column to tile[32][33] pushes Transpose to ~90% peak HBM." } },
        { ch: "07", active: ["shfl"], title: { vi: "3. Rút gọn thanh ghi với Warp Shuffle", en: "3. Register-Only Warp Shuffle" }, desc: { vi: "__shfl_down_sync rút gọn 32 luồng cuối không cần chạm Shared Memory.", en: "__shfl_down_sync reduces the last 32 lanes entirely in registers." } }
      ]
    });
  };

  // 9. GPU HBM COALESCING
  window.EXPLORE_SCENES.coalescing = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 4 · Global Memory Coalescing (Sector 32B trên HBM3 / L2)", en: "Level 4 · Global Memory Coalescing (32B Sectors on HBM3 / L2)" },
      boxes: [
        { id: "coal", x: 48, y: 96, w: 864, h: 174, fill: "#ecfdf5", stroke: "#10b981", title: { vi: "Hợp nhất (Coalesced, Stride-1): A[tid] → 4 Sectors = 128 B (100% Hiệu suất!)", en: "Coalesced (Stride-1): A[tid] → 4 Sectors = 128 B (100% Efficiency!)" }, sub: "col = blockIdx.x * blockDim.x + threadIdx.x  |  SoA layout  |  float4 LDG.E.128" },
        { id: "strided", x: 48, y: 300, w: 864, h: 184, fill: "#fee2e2", stroke: "#dc2626", title: { vi: "Nhảy bước (Strided-32): A[tid * 32] → 32 Sectors = 1,024 B (Chỉ 12.5%!)", en: "Strided-32: A[tid * 32] → 32 Sectors = 1,024 B (Only 12.5% Efficiency!)" }, sub: { vi: "Lãng phí 87.5% băng thông HBM — chậm hơn bản Coalesced tới 8×!", en: "Wastes 87.5% of HBM bandwidth — up to 8× slower than Coalesced!" } }
      ],
      footer: { vi: "Luôn gán threadIdx.x cho chiều cột (col) để 32 luồng đọc liền kề nhau!", en: "Always map threadIdx.x to columns (col) for contiguous warp loads!" },
      steps: [
        { ch: "06", active: ["strided"], title: { vi: "1. Truy cập nhảy bước phá hỏng HBM", en: "1. Strided Access Starves HBM" }, desc: { vi: "32 luồng chạm 32 sector riêng biệt, tải 1,024B chỉ để dùng 128B.", en: "32 lanes hit 32 separate sectors, fetching 1,024B for 128B of useful data." } },
        { ch: "06", active: ["coal"], title: { vi: "2. Truy cập hợp nhất đạt 100%", en: "2. Coalesced Access Hits 100%" }, desc: { vi: "32 float liên tiếp gộp thành đúng 4 sector 32B — bão hòa băng thông HBM3!", en: "32 contiguous floats coalesce into 4 sectors — saturating HBM3!" } }
      ]
    });
  };

  // 10. TENSOR CORES & TRITON
  window.EXPLORE_SCENES.tensor = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 4 · Tensor Cores (WMMA), Tiled GEMM & Kernel Fusion (Triton)", en: "Level 4 · Tensor Cores (WMMA), Tiled GEMM & Kernel Fusion (Triton)" },
      boxes: [
        { id: "tile", x: 48, y: 96, w: 416, h: 184, fill: "#ffffff", stroke: "#64748b", title: "Tiled Shared-Memory GEMM", sub: { vi: "Naive AI = 0.25 → Tiled (T=32) AI = 8.0 FLOP/B\nCắt giảm 32× lượt đọc HBM!", en: "Naive AI = 0.25 → Tiled (T=32) AI = 8.0 FLOP/B\nCuts HBM traffic by 32×!" } },
        { id: "wmma", x: 496, y: 96, w: 416, h: 184, fill: "#0f5132", stroke: "#34d399", title: "Tensor Cores (D = A×B + C)", sub: { vi: "1 lệnh Warp HMMA tính trọn khối 16×16×16\n989 TFLOP/s BF16 trên H100 (~15× FP32)!", en: "Single warp HMMA computes 16×16×16 tile\n989 TFLOP/s BF16 on H100 (~15× FP32)!" } },
        { id: "triton", x: 48, y: 310, w: 864, h: 174, fill: "#1e293b", stroke: "#38bdf8", title: "OpenAI Triton & Kernel Fusion (FlashAttention)", sub: { vi: "Giữ toàn bộ khối trung gian trên SRAM — không bao giờ ghi ma trận N×N ra HBM!\nKiểm chứng bằng Nsight Compute (ncu) & cuobjdump --dump-sass", en: "Keep intermediate tiles in SRAM — never materialize N×N matrices in HBM!\nProfile with Nsight Compute (ncu) & cuobjdump --dump-sass" } }
      ],
      footer: { vi: "@triton.jit  // Lập trình mức khối (Block-Level) tự sinh Coalescing & Tensor Cores!", en: "@triton.jit  // Block-level GPU kernels with automatic Coalescing & Tensor Cores!" },
      steps: [
        { ch: "08", active: ["tile"], title: { vi: "1. Tăng Cường độ số học bằng Tiling", en: "1. Lift Arithmetic Intensity via Tiling" }, desc: { vi: "Nạp khối 32×32 vào Shared Memory giúp tái sử dụng dữ liệu 32 lần trước khi trả về HBM.", en: "Staging 32×32 tiles in SRAM reuses every loaded float 32 times." } },
        { ch: "08", active: ["wmma", "triton"], title: { vi: "2. Tăng tốc 15× với Tensor Cores & Fusion", en: "2. 15× Compute with Tensor Cores & Fusion" }, desc: { vi: "Hợp nhất các phép toán trên SRAM để đạt tốc độ sát đỉnh Roofline.", en: "Fuse ops on SRAM and invoke Tensor Cores to hit the Roofline ceiling." } }
      ]
    });
  };

  // 11. RING-ALLREDUCE
  window.EXPLORE_SCENES.ring = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 1 · Ring-AllReduce (NCCL) & Song song hóa 3D LLM", en: "Level 1 · Bandwidth-Optimal Ring-AllReduce (NCCL) & 3D LLM" },
      boxes: [
        { id: "g0", x: 100, y: 100, w: 180, h: 96, fill: "#1e293b", stroke: "#34d399", title: "GPU 0", sub: "Chunk 0..3" },
        { id: "g1", x: 680, y: 100, w: 180, h: 96, fill: "#1e293b", stroke: "#34d399", title: "GPU 1", sub: "Chunk 0..3" },
        { id: "g2", x: 680, y: 310, w: 180, h: 96, fill: "#1e293b", stroke: "#34d399", title: "GPU 2", sub: "Chunk 0..3" },
        { id: "g3", x: 100, y: 310, w: 180, h: 96, fill: "#1e293b", stroke: "#34d399", title: "GPU 3", sub: "Chunk 0..3" },
        { id: "center", x: 330, y: 170, w: 300, h: 164, fill: "#ecfdf5", stroke: "#10b981", title: "2 Phases · < 2N / GPU", sub: { vi: "1. Reduce-Scatter (P−1 bước)\n2. AllGather (P−1 bước)\nĐộc lập với số lượng GPU P!", en: "1. Reduce-Scatter (P−1 steps)\n2. AllGather (P−1 steps)\nIndependent of GPU count P!" } }
      ],
      arrows: [
        [280, 148, 680, 148, "#10b981"], [770, 196, 770, 310, "#10b981"],
        [680, 358, 280, 358, "#10b981"], [190, 310, 190, 196, "#10b981"]
      ],
      footer: { vi: "3D Parallelism = DP (FSDP/ZeRO) × TP (NVLink nội nút) × PP (InfiniBand liên nút)", en: "3D Parallelism = DP (FSDP/ZeRO) × TP (Intra-node NVLink) × PP (Inter-node IB)" },
      steps: [
        { ch: "10", active: ["g0", "g1", "g2", "g3", "center"], title: { vi: "1. Pha Reduce-Scatter", en: "1. Reduce-Scatter Phase" }, desc: { vi: "Mỗi GPU gửi mảnh N/P sang GPU kế tiếp và cộng dồn; sau P−1 bước mỗi GPU giữ 1 mảnh tổng hoàn chỉnh.", en: "Each GPU sends an N/P chunk and accumulates; after P−1 hops each holds one complete reduced chunk." } },
        { ch: "10", active: ["center", "g0", "g1", "g2", "g3"], title: { vi: "2. Pha AllGather", en: "2. AllGather Phase" }, desc: { vi: "Phát tán mảnh tổng hoàn chỉnh đi vòng tròn thêm P−1 bước để mọi GPU đều nhận đủ toàn bộ N phần tử.", en: "Circulate completed chunks for P−1 more hops so every GPU receives all N reduced values." } }
      ]
    });
  };

  // 12. INTERCONNECT
  window.EXPLORE_SCENES.interconnect = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 1 · Mạng InfiniBand RDMA & Chồng lấn MPI Không chặn", en: "Level 1 · InfiniBand RDMA & Non-Blocking MPI Overlap" },
      boxes: [
        { id: "hock", x: 48, y: 96, w: 864, h: 150, fill: "#ffffff", stroke: "#64748b", title: "Hockney Model: T_comm(n) = α + n / β", sub: { vi: "Gom gói nhỏ thành mảng lớn để triệt tiêu độ trễ khởi tạo α (~1.5 µs)!", en: "Coalesce tiny messages into bulk buffers to amortize startup latency α (~1.5 µs)!" } },
        { id: "ov", x: 48, y: 278, w: 864, h: 204, fill: "#ecfdf5", stroke: "#10b981", title: "MPI_Isend / MPI_Irecv + compute_interior() + MPI_Waitall", sub: { vi: "Card mạng RDMA truyền viền Halo song song trong lúc CPU tính toàn bộ phần lõi!\nT_step = max(T_comm, T_interior) + T_boundary", en: "RDMA NIC transfers Halo cells while CPU computes independent interior cells!\nT_step = max(T_comm, T_interior) + T_boundary" } }
      ],
      footer: { vi: "Không bao giờ sửa bộ đệm gửi hoặc đọc bộ đệm nhận trước MPI_Waitall!", en: "Never touch send/recv buffers before MPI_Waitall completes!" },
      steps: [
        { ch: "09", active: ["hock"], title: { vi: "1. Gom thông điệp (Coalescing)", en: "1. Message Coalescing" }, desc: { vi: "1 gói 800 KB nhanh hơn 100,000 gói 8 B gần 5,000 lần nhờ tránh 100,000×α.", en: "One 800 KB message beats 100,000 8B messages by ~5,000×." } },
        { ch: "09", active: ["ov"], title: { vi: "2. Ẩn mạng bằng MPI_Isend/Irecv", en: "2. Hide Network via MPI_Isend/Irecv" }, desc: { vi: "Che giấu 100% độ trễ mạng nếu thời gian tính phần lõi ≥ thời gian truyền Halo.", en: "Hides 100% of network time whenever interior compute ≥ halo transfer time." } }
      ]
    });
  };

  // 13. NUMA MEMORY
  window.EXPLORE_SCENES.numa = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 2 · Bộ nhớ NUMA First-Touch & Xen kẽ Bank (Interleaving)", en: "Level 2 · NUMA First-Touch & Memory Bank Interleaving" },
      boxes: [
        { id: "n0", x: 48, y: 96, w: 390, h: 180, fill: "#ecfdf5", stroke: "#10b981", title: "NUMA Node 0 (Local ~80 ns)", sub: { vi: "Socket 0 ↔ DDR5 Local Banks\nFirst-Touch song song giữ 100% Local!", en: "Socket 0 ↔ Local DDR5 Banks\nParallel First-Touch keeps 100% Local!" } },
        { id: "n1", x: 522, y: 96, w: 390, h: 180, fill: "#fef3c7", stroke: "#d97706", title: "NUMA Node 1 (Remote ~160 ns)", sub: { vi: "Nếu khởi tạo tuần tự trên Socket 0,\nSocket 1 phải đọc xuyên UPI (chậm 2×)!", en: "Serial init on Socket 0 forces Socket 1\nacross UPI (2× slower)!" } },
        { id: "banks", x: 48, y: 312, w: 864, h: 170, fill: "#1e293b", stroke: "#38bdf8", title: "Low-Order Bank Interleaving: bank = addr mod B", sub: { vi: "Stride-1 quét đủ B bank song song · Bước nhảy 2^k gây xung đột Bank & Cache Thrashing!", en: "Stride-1 hits all B banks in parallel · Power-of-2 strides trigger Bank Conflicts!" } }
      ],
      arrows: [[438, 186, 522, 186, "#d97706", "6 4"]],
      footer: { vi: "OMP_PROC_BIND=spread OMP_PLACES=cores  // Khai thác băng thông cả 2 Socket!", en: "OMP_PROC_BIND=spread OMP_PLACES=cores  // Saturate both sockets' DRAM!" },
      steps: [
        { ch: "03", active: ["n0", "n1"], title: { vi: "1. First-Touch trên Linux", en: "1. Linux First-Touch Policy" }, desc: { vi: "Khởi tạo mảng bằng vòng lặp OpenMP song song để mỗi Socket tự sở hữu trang RAM cục bộ.", en: "Initialize arrays in parallel so pages map to each thread's local NUMA socket." } },
        { ch: "03", active: ["banks"], title: { vi: "2. Tránh bước nhảy lũy thừa 2", en: "2. Avoid Power-of-2 Strides" }, desc: { vi: "Duyệt Row-Major stride-1 hoặc thêm cột đệm để phân tán đều qua toàn bộ các Bank.", en: "Traverse Row-Major stride-1 or pad rows to spread accesses across all banks." } }
      ]
    });
  };

  // 14. CUDA STREAMS / PCIE
  window.EXPLORE_SCENES.streams = function (ctx) {
    return buildConceptScene(ctx, {
      heading: { vi: "Cấp 2 · PCIe Gen5 vs NVLink & Pipeline Chồng lấn CUDA Streams", en: "Level 2 · PCIe Gen5 vs. NVLink & CUDA Streams Pipeline Overlap" },
      boxes: [
        { id: "seq", x: 48, y: 96, w: 864, h: 150, fill: "#fee2e2", stroke: "#dc2626", title: { vi: "Tuần tự (Default Stream 0): [ H2D toàn bộ ] → [ Kernel ] → [ D2H ] = 30 ms", en: "Sequential (Stream 0): [ Full H2D ] → [ Kernel ] → [ D2H ] = 30 ms" }, sub: "SM sits idle during PCIe copy; PCIe sits idle during Kernel!" },
        { id: "pipe", x: 48, y: 276, w: 864, h: 206, fill: "#ecfdf5", stroke: "#10b981", title: { vi: "4 CUDA Streams + Pinned Memory: Chồng lấn H2D || Kernel || D2H = 15 ms (2×!)", en: "4 CUDA Streams + Pinned Memory: Overlapped H2D || Kernel || D2H = 15 ms (2×!)" }, sub: "Stream 0: [H2D][Krn][D2H]  |  Stream 1:    [H2D][Krn][D2H]  |  Stream 2:       [H2D][Krn][D2H]" }
      ],
      footer: { vi: "cudaMallocHost(&h_ptr, bytes);  // Bắt buộc Pinned Memory cho cudaMemcpyAsync!", en: "cudaMallocHost(&h_ptr, bytes);  // Pinned Host Memory required for async DMA!" },
      steps: [
        { ch: "06", active: ["seq"], title: { vi: "1. Nghẽn cổ chai PCIe tuần tự", en: "1. Sequential PCIe Bottleneck" }, desc: { vi: "Truyền toàn bộ rồi mới tính khiến GPU bỏ trống gần 2/3 thời gian.", en: "Waiting for full H2D before compute leaves SMs idle most of the time." } },
        { ch: "06", active: ["pipe"], title: { vi: "2. Chồng lấn 3 tầng bằng Streams", en: "2. 3-Stage Stream Overlap" }, desc: { vi: "Cắt dữ liệu thành 4 mảnh trên 4 Stream + Pinned RAM giảm một nửa tổng thời gian!", en: "Chunking into 4 streams with Pinned RAM cuts total wall-clock time in half!" } }
      ]
    });
  };
})();
