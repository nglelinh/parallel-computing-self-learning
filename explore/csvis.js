(function () {
  "use strict";
  const BASE = "https://cs-visual-lab.vercel.app/modules/";
  const STORAGE_KEY = "pc-explore-lang";
  const GROUPS = [
{
  "title": {
    "vi": "Phòng thí nghiệm tích hợp (2)",
    "en": "Built-in Interactive Labs (2)"
  },
  "items": [
{
      "vi": "Tối ưu hóa Song song & Định luật Amdahl",
      "en": "Parallel Computing & Optimization",
      "url": "./labs/parallel-computing-optimization.html"
},
    {
      "vi": "Thuật toán nhân ma trận song song Cannon",
      "en": "Cannon Parallel Matrix Multiplication",
      "url": "./labs/cannon-algorithm.html"
    }
  ]
},

    {
      title: { vi: "GPU & Thực thi song song (6)", en: "GPU & Parallel Execution (6)" },
      items: [
        ["10-1-gpu-vs-cpu", "So sánh GPU & CPU", "GPU vs CPU"],
        ["10-3-warp", "Warp & SIMT trên GPU", "GPU Warp & SIMT"],
        ["2-9-memory-ordering", "Thứ tự bộ nhớ", "Memory Ordering"],
        ["2-10-simd", "Vector hóa SIMD", "SIMD Vectorization"],
        ["3-5-concurrency", "Đồng thời & Đồng bộ hóa", "Concurrency"],
        ["3-6-deadlock", "Khóa chết (Deadlock)", "Deadlock"]
      ]
    },
    {
      title: { vi: "Hệ thống phân tán (3)", en: "Distributed Systems (3)" },
      items: [
        ["7-1-raft", "Đồng thuận Raft", "Raft Consensus"],
        ["7-4-consistent-hashing", "Băm nhất quán", "Consistent Hashing"],
        ["7-6-vector-clocks", "Đồng hồ vector", "Vector Clocks"]
      ]
    }
  ];

  const btn = document.getElementById("btn-csvis");
  const dialog = document.getElementById("csvis-dialog");
  const closeBtn = document.getElementById("csvis-close");
  const search = document.getElementById("csvis-search");
  const tree = document.getElementById("csvis-tree");
  const titleEl = document.getElementById("csvis-title");
  const subEl = document.getElementById("csvis-sub");
  const creditEl = document.getElementById("csvis-credit");
  const allEl = document.getElementById("csvis-all");
  const btnLang = document.getElementById("btn-lang");
  if (!btn || !dialog || !tree) return;

  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "vi") return saved;
    } catch (_) {}
    if (btnLang && btnLang.textContent.trim() === "VI") return "en";
    return "vi";
  }

  function render() {
    const lang = getLang();
    const q = (search && search.value || "").trim().toLowerCase();
    if (titleEl) titleEl.textContent = lang === "en" ? "CS Visual Lab — Interactive Labs" : "CS Visual Lab — Phòng thí nghiệm tương tác";
    if (subEl) subEl.textContent = lang === "en"
      ? "9 interactive simulations linked to parallel & distributed systems (opens in a new tab)."
      : "9 mô phỏng tương tác cho tính toán song song & hệ thống phân tán (mở tab mới).";
    if (closeBtn) {
      closeBtn.textContent = lang === "en" ? "✕ Close" : "✕ Đóng";
      closeBtn.setAttribute("aria-label", lang === "en" ? "Close" : "Đóng");
    }
    if (search) search.placeholder = lang === "en" ? "Filter simulations (e.g. warp, simd, raft, deadlock...)" : "Tìm nhanh mô phỏng (ví dụ: warp, simd, raft, deadlock...)";
    if (creditEl) creditEl.innerHTML = (lang === "en" ? "MIT open source: " : "Nguồn mở MIT: ") +
      '<a href="https://cs-visual-lab.vercel.app/" target="_blank" rel="noopener noreferrer">CS Visual Lab</a>';
    if (allEl) allEl.textContent = lang === "en" ? "Open full lab →" : "Mở toàn bộ trang →";

    let html = "";
    let count = 0;
    for (const g of GROUPS) {
      const filtered = g.items.filter(([slug, vi, en]) => {
        if (!q) return true;
        return slug.toLowerCase().includes(q) || vi.toLowerCase().includes(q) || en.toLowerCase().includes(q);
      });
      if (!filtered.length) continue;
      count += filtered.length;
      html += '<div class="ov-group"><h3 class="ov-group-title">' + g.title[lang] + '</h3><div class="csvis-grid">';
      for (const [slug, vi, en] of filtered) {
        const label = lang === "en" ? en : vi;
        html += '<a class="csvis-card" href="' + BASE + slug + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + label + '</span><span class="csvis-card-arrow" aria-hidden="true">↗</span></a>';
      }
      html += "</div></div>";
    }
    tree.innerHTML = count ? html : '<p class="csvis-empty">' + (lang === "en" ? "No matching simulations." : "Không tìm thấy mô phỏng phù hợp.") + "</p>";
  }

  btn.addEventListener("click", () => {
    render();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "open");
    if (search) search.focus();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  if (search) search.addEventListener("input", render);
  if (btnLang) btnLang.addEventListener("click", () => setTimeout(render, 0));
})();
