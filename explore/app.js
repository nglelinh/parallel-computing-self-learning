/* Điều phối điều hướng 4 cấp, song ngữ VI/EN, Bản đồ tổng quan và khung giải thích cho /explore/ */
(function () {
  const NODES = window.EXPLORE_NODES;
  const SCENES = window.EXPLORE_SCENES;
  const CHAPTERS = window.EXPLORE_CHAPTERS;

  const svgEl = document.getElementById("stage-svg");
  const controlsEl = document.getElementById("stage-controls");
  const infoEl = document.getElementById("info-content");
  const crumbEl = document.getElementById("breadcrumb");
  const chipEl = document.getElementById("chipbar");
  const bannerEl = document.getElementById("step-banner");
  const badgeEl = document.getElementById("step-badge");
  const textEl = document.getElementById("step-text");
  const btnUp = document.getElementById("btn-up");
  const btnTheme = document.getElementById("btn-theme");
  const btnLang = document.getElementById("btn-lang");
  const btnOv = document.getElementById("btn-overview");
  const ovDlg = document.getElementById("overview-dialog");
  const ovClose = document.getElementById("ov-close");
  const ovSearch = document.getElementById("ov-search");
  const ovTree = document.getElementById("ov-tree");

  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") === "en" ? "en" : (localStorage.getItem("pc-explore-lang") === "en" ? "en" : "vi");
  let currentId = "cluster";
  let cleanup = function () {};

  const UI_TXT = {
    vi: {
      home: "← Trang chủ", brand: "Khám phá Hệ thống Song song", ovBtn: "☰ Bản đồ tổng quan", upBtn: "↑ Lên một cấp",
      dark: "☾ Tối", light: "☀ Sáng",
      ovTitle: "Bản đồ tổng quan 4 cấp",
      ovSub: "Bấm vào bất kỳ thành phần phần cứng, mạng cụm, bộ nhớ NUMA, CPU đa nhân, GPU SM, Warp hay Ring-AllReduce nào để mở trực tiếp.",
      ovPh: "Tìm nhanh (Cluster, NUMA, MESI, SIMD, OpenMP, GPU, Warp, Bank, Tensor, Ring-AllReduce...)",
      zoomIn: "Phóng to bên trong:", sameLvl: "Cùng cấp:", zoomBox: "Bấm để phóng to sâu hơn",
      what: "Nó là gì?", how: "Hoạt động ra sao?", why: "Tại sao quan trọng?",
      specs: "Thông số thực tế", rel: "Kết nối liên quan",
      fact: "Góc hiệu năng (Performance Insight)", lessons: "Liên kết bài học",
      thKey: "Hạng mục", thVal: "Giá trị điển hình",
      credit: 'Bố cục khám phá hai khung đồng bộ với khóa học Kiến trúc Máy tính & cảm hứng từ <a href="https://ayan-1829.github.io/inside-the-computer/" target="_blank" rel="noopener">Inside the Computer</a>; toàn bộ sơ đồ SVG, mô phỏng từng bước và nội dung song ngữ được xây dựng riêng cho Tính toán Song song.'
    },
    en: {
      home: "← Course Home", brand: "Parallel Systems Explorer", ovBtn: "☰ Overview Map", upBtn: "↑ Level Up",
      dark: "☾ Dark", light: "☀ Light",
      ovTitle: "4-Level Parallel Architecture Map",
      ovSub: "Jump directly to any cluster network, NUMA node, multi-core CPU, MESI cache, SIMD ALU, GPU SM, Warp, Shared Memory or Ring-AllReduce view.",
      ovPh: "Quick filter (Cluster, NUMA, MESI, SIMD, OpenMP, GPU, Warp, Bank, Tensor, Ring-AllReduce...)",
      zoomIn: "Inside this view:", sameLvl: "Same level:", zoomBox: "Go deeper",
      what: "What is it?", how: "How does it work?", why: "Why it matters",
      specs: "Key specifications", rel: "Related components",
      fact: "Performance Insight", lessons: "Related course chapters",
      thKey: "Specification", thVal: "Typical value",
      credit: 'Two-pane explorer architecture aligned with Computer Architecture Self-Learning and inspired by <a href="https://ayan-1829.github.io/inside-the-computer/" target="_blank" rel="noopener">Inside the Computer</a>; all SVG schematics, step animations and bilingual content are built specifically for Parallel Computing.'
    }
  };

  function getTitle(id) {
    return NODES[id] ? NODES[id].title[lang] : id;
  }

  function getParent(id) {
    return NODES[id] ? NODES[id].parent : null;
  }

  function syncChrome() {
    const T = UI_TXT[lang];
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    btnTheme.textContent = dark ? T.light : T.dark;
    if (btnLang) btnLang.textContent = lang === "vi" ? "EN" : "VI";
    const map = { "ui-home": T.home, "ui-brand": T.brand, "ui-ov-btn": T.ovBtn, "ui-up-btn": T.upBtn, "ov-title": T.ovTitle };
    Object.keys(map).forEach(function (k) { const el = document.getElementById(k); if (el) el.textContent = map[k]; });
    const sub = document.querySelector(".ov-sub");
    if (sub) sub.textContent = T.ovSub;
    if (ovSearch) ovSearch.placeholder = T.ovPh;
    document.title = (lang === "en" ? "Parallel Systems Explorer — Parallel Computing Self-Learning" : "Khám phá Hệ thống Song song — Tính toán Song song tự học");
  }

  if (localStorage.getItem("pc-explore-theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");
  btnTheme.onclick = function () {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (dark) { document.documentElement.removeAttribute("data-theme"); localStorage.setItem("pc-explore-theme", "light"); }
    else { document.documentElement.setAttribute("data-theme", "dark"); localStorage.setItem("pc-explore-theme", "dark"); }
    syncChrome();
  };
  if (btnLang) {
    btnLang.onclick = function () {
      lang = lang === "vi" ? "en" : "vi";
      localStorage.setItem("pc-explore-lang", lang);
      syncChrome();
      go(currentId, false);
    };
  }

  function renderOverview(filter) {
    const q = (filter || "").trim().toLowerCase();
    const groups = [
      {
        title: lang === "en" ? "Level 1 · Supercomputer Cluster & Distributed Network" : "Cấp 1 · Toàn cảnh Siêu máy tính & Cụm Phân tán",
        ids: ["cluster", "interconnect", "ring-allreduce"]
      },
      {
        title: lang === "en" ? "Level 2 · Multi-Socket NUMA Compute Node" : "Cấp 2 · Nút Tính toán NUMA + GPU",
        ids: ["node", "numa-memory", "pcie-nvlink"]
      },
      {
        title: lang === "en" ? "Level 3 · Multi-Core CPU & Shared-Memory Parallelism" : "Cấp 3 · CPU Đa nhân, Đồng bộ Cache & OpenMP",
        ids: ["cpu-multicore", "cache-mesi", "simd-alu", "openmp-threads"]
      },
      {
        title: lang === "en" ? "Level 3 & 4 · GPU SIMT Architecture, Shared Memory & Tensor Cores" : "Cấp 3 & 4 · Kiến trúc GPU SIMT, Shared Memory & Tensor Cores",
        ids: ["gpu-device", "gpu-sm", "gpu-hbm", "tensor-cores"]
      }
    ];

    ovTree.innerHTML = "";
    groups.forEach(function (g) {
      const matched = g.ids.filter(function (id) {
        if (!NODES[id]) return false;
        if (!q) return true;
        const label = getTitle(id).toLowerCase();
        const lead = NODES[id].lead[lang].toLowerCase();
        return id.toLowerCase().indexOf(q) >= 0 || label.indexOf(q) >= 0 || lead.indexOf(q) >= 0;
      });
      if (!matched.length) return;
      const sec = document.createElement("div"); sec.className = "ov-group";
      sec.innerHTML = '<div class="ov-group-title">' + g.title + '</div><div class="ov-grid"></div>';
      const grid = sec.querySelector(".ov-grid");
      matched.forEach(function (id) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (id === currentId ? " active" : "");
        b.textContent = getTitle(id).split(" — ")[0];
        b.onclick = function () { ovDlg.close(); go(id); };
        grid.appendChild(b);
      });
      ovTree.appendChild(sec);
    });
  }

  btnOv.onclick = function () { renderOverview(""); ovSearch.value = ""; ovDlg.showModal(); ovSearch.focus(); };
  ovClose.onclick = function () { ovDlg.close(); };
  ovSearch.oninput = function () { renderOverview(this.value); };

  function renderBreadcrumb(id) {
    const trail = [];
    let cur = id, guard = 0;
    while (cur && guard++ < 8) {
      trail.unshift(cur);
      cur = getParent(cur);
    }
    crumbEl.innerHTML = "";
    trail.forEach(function (tid, i) {
      if (i > 0) { const s = document.createElement("span"); s.textContent = "›"; crumbEl.appendChild(s); }
      const shortName = getTitle(tid).split(" — ")[0];
      if (i === trail.length - 1) {
        const sp = document.createElement("span"); sp.className = "crumb-current"; sp.textContent = shortName; crumbEl.appendChild(sp);
      } else {
        const b = document.createElement("button"); b.type = "button"; b.textContent = shortName; b.onclick = function () { go(tid); }; crumbEl.appendChild(b);
      }
    });
  }

  function renderChipbar(id) {
    const T = UI_TXT[lang];
    chipEl.innerHTML = "";
    const lbl = document.createElement("span"); lbl.className = "chip-label";
    let list = [];
    const node = NODES[id];
    if (node && node.children && node.children.length > 0) {
      lbl.textContent = T.zoomIn; list = node.children;
    } else {
      const p = getParent(id);
      if (p && NODES[p]) { lbl.textContent = T.sameLvl; list = NODES[p].children || []; }
    }
    chipEl.appendChild(lbl);
    list.forEach(function (cid) {
      if (!NODES[cid]) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (cid === id ? " active" : "");
      btn.innerHTML = '<span class="chip-dot"></span><span>' + getTitle(cid).split(" — ")[0] + '</span>';
      btn.onclick = function () { go(cid); };
      chipEl.appendChild(btn);
    });
  }

  function renderInfo(node) {
    const T = UI_TXT[lang];
    const lvlLabel = (lang === "en" ? "Level " : "Cấp ") + node.level;
    let html = '<span class="level-tag">' + lvlLabel + '</span>' +
      '<h1 class="info-title">' + node.title[lang] + '</h1>' +
      '<p class="info-lead">' + node.lead[lang] + '</p>';

    if (node.children && node.children.length > 0) {
      html += '<div class="zoom-box"><div class="zoom-box-label">' + T.zoomBox + '</div><div class="zoom-pills">';
      node.children.forEach(function (cid) {
        if (NODES[cid]) html += '<button type="button" class="btn" data-zoom="' + cid + '">' + getTitle(cid).split(" — ")[0] + ' →</button>';
      });
      html += '</div></div>';
    }

    html += '<section class="info-sec"><h2>' + T.what + '</h2><p>' + node.what[lang] + '</p></section>' +
      '<section class="info-sec"><h2>' + T.how + '</h2><p>' + node.how[lang] + '</p></section>' +
      '<section class="info-sec"><h2>' + T.why + '</h2><p>' + node.why[lang] + '</p></section>';

    if (node.specs && node.specs.length > 0) {
      html += '<section class="info-sec"><h2>' + T.specs + '</h2><table class="spec-table"><thead><tr><th>' + T.thKey + '</th><th>' + T.thVal + '</th></tr></thead><tbody>' +
        node.specs.map(function (r) { return '<tr><td>' + (typeof r[0] === "object" ? r[0][lang] : r[0]) + '</td><td>' + (typeof r[1] === "object" ? r[1][lang] : r[1]) + '</td></tr>'; }).join("") + '</tbody></table></section>';
    }

    if (node.rel && node.rel.length > 0) {
      html += '<section class="info-sec"><h2>' + T.rel + '</h2><div class="rel-list">' +
        node.rel.map(function (rid) { return NODES[rid] ? '<button type="button" class="chip" data-zoom="' + rid + '">' + getTitle(rid).split(" — ")[0] + '</button>' : ''; }).join("") +
        '</div></section>';
    }

    if (node.fact) {
      html += '<section class="info-sec"><h2>' + T.fact + '</h2><div class="fact-box">' + node.fact[lang] + '</div></section>';
    }

    if (node.chapters && node.chapters.length > 0) {
      html += '<section class="info-sec"><h2>' + T.lessons + '</h2><ul class="lesson-links">' +
        node.chapters.map(function (ch) {
          const c = CHAPTERS[ch];
          if (!c) return "";
          return '<li><a href="../contents/' + lang + '/chapter' + ch + '/">' + (lang === "en" ? "Chapter " : "Chương ") + ch + ': ' + c[lang] + ' →</a></li>';
        }).join("") + '</ul></section>';
    }

    html += '<p class="credit-note">' + T.credit + '</p>';
    infoEl.innerHTML = html;

    infoEl.querySelectorAll("[data-zoom]").forEach(function (el) {
      el.onclick = function () { go(el.getAttribute("data-zoom")); };
    });
  }

  function go(id, pushHash) {
    if (!NODES[id]) id = "cluster";
    cleanup();
    cleanup = function () {};
    currentId = id;
    const node = NODES[id];

    if (pushHash !== false) {
      try { history.replaceState(null, "", "#" + id); } catch (e) {}
    }

    btnUp.hidden = !node.parent;
    btnUp.onclick = function () { if (node.parent) go(node.parent); };

    renderBreadcrumb(id);
    renderChipbar(id);
    renderInfo(node);

    bannerEl.hidden = true;
    controlsEl.innerHTML = "";
    svgEl.innerHTML = "";

    const ctx = {
      svg: svgEl,
      controls: controlsEl,
      banner: bannerEl,
      badge: badgeEl,
      stepText: textEl,
      lang: lang,
      go: go
    };

    const renderer = SCENES[node.scene] || SCENES.cluster;
    const maybeCleanup = renderer(ctx, node);
    if (typeof maybeCleanup === "function") cleanup = maybeCleanup;
  }

  window.addEventListener("hashchange", function () {
    const h = location.hash.replace(/^#/, "");
    if (h && NODES[h] && h !== currentId) go(h, false);
  });

  syncChrome();
  const initHash = location.hash.replace(/^#/, "");
  go(NODES[initHash] ? initHash : "cluster", false);
})();
