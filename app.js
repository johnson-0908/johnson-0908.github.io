(() => {
  const EMAIL = "johnson@eoait.com";
  const GITHUB_USER = "johnson-0908";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 主题切换 */
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("jj_theme_v5", theme);
    drawPlum();
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(cur === "light" ? "dark" : "light");
  }

  /* 静默点击复制（原地文字轻切换，无弹窗打扰） */
  function bindCopyButtons() {
    document.querySelectorAll("[data-copy-email]").forEach((btn) => {
      const origin = btn.textContent;
      let timer = null;
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(EMAIL);
        } catch {
          const area = document.createElement("textarea");
          area.value = EMAIL;
          area.style.cssText = "position:fixed;opacity:0";
          document.body.appendChild(area);
          area.select();
          try { document.execCommand("copy"); } catch {}
          document.body.removeChild(area);
        }
        btn.textContent = "已复制";
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent = origin; }, 1600);
      });
    });
  }

  /* 极淡边缘枝条画布（灵感来自经典开源作者主页，绘制完成后自动停止，不占 CPU） */
  let plumRaf = 0;
  function drawPlum() {
    cancelAnimationFrame(plumRaf);
    const canvas = document.getElementById("plum-canvas");
    if (!canvas || reduced || window.innerWidth < 900) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const stroke = getComputedStyle(document.documentElement).getPropertyValue("--branch").trim() || "rgba(255,255,255,0.08)";
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.85;

    const r15 = Math.PI / 12;
    const len = 6;
    let queue = [];
    let stepsCount = 0;
    const MAX_STEPS = 420;

    const step = (x, y, rad, depth) => {
      if (stepsCount >= MAX_STEPS) return;
      const length = Math.random() * len + 2;
      const nx = x + length * Math.cos(rad);
      const ny = y + length * Math.sin(rad);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      stepsCount++;

      if (nx < -60 || nx > w + 60 || ny < -60 || ny > h + 60) return;
      const rate = depth < 4 ? 0.85 : 0.48;
      if (Math.random() < rate) {
        queue.push(() => step(nx, ny, rad + Math.random() * r15, depth + 1));
      }
      if (Math.random() < rate) {
        queue.push(() => step(nx, ny, rad - Math.random() * r15, depth + 1));
      }
    };

    // 仅从左右边缘生长，保持中间阅读区安静留白
    queue = [
      () => step(0, h * (0.18 + Math.random() * 0.25), 0.15, 0),
      () => step(w, h * (0.42 + Math.random() * 0.3), Math.PI - 0.15, 0),
    ];

    let last = 0;
    const frame = (ts) => {
      if (ts - last > 38) {
        last = ts;
        const batch = queue;
        queue = [];
        for (let i = 0; i < batch.length; i++) {
          if (Math.random() < 0.5) queue.push(batch[i]);
          else batch[i]();
        }
      }
      if (queue.length > 0 && stepsCount < MAX_STEPS) {
        plumRaf = requestAnimationFrame(frame);
      }
    };
    plumRaf = requestAnimationFrame(frame);
  }

  /* 渲染真实 53 周单色提交热力图 */
  function initHeatmap() {
    const grid = document.getElementById("hm-grid");
    const info = document.getElementById("hm-info");
    if (!grid) return;

    fetch("./contrib.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.weeks)) return;
        let active = 0, best = 0, cur = 0;
        const frag = document.createDocumentFragment();

        data.weeks.forEach((week) => {
          const col = document.createElement("div");
          col.className = "hm-col";
          week.forEach(([date, count, lvl]) => {
            if (count > 0) { active++; cur++; best = Math.max(best, cur); } else { cur = 0; }
            const cell = document.createElement("div");
            cell.className = "hm-cell";
            cell.dataset.l = String(lvl);
            cell.addEventListener("pointerenter", () => {
              if (info) info.textContent = count > 0 ? `${date} · ${count} 次提交` : `${date} · 无提交`;
            });
            col.appendChild(cell);
          });
          frag.appendChild(col);
        });

        const defaultText = `近 52 周提交记录 · 最长连续 ${best} 天`;
        grid.innerHTML = "";
        grid.appendChild(frag);
        grid.addEventListener("pointerleave", () => { if (info) info.textContent = defaultText; });
        if (info) info.textContent = defaultText;

        if (typeof data.total === "number") document.getElementById("fig-total").textContent = String(data.total);
        document.getElementById("fig-days").textContent = String(active);
        if (typeof data.releases === "number") document.getElementById("fig-releases").textContent = String(data.releases);
        if (typeof data.pubRepos === "number") document.getElementById("fig-repos").textContent = String(data.pubRepos);
      })
      .catch(() => {});
  }

  /* 同步公开仓库数 */
  async function syncRepoCount() {
    const key = "jj_gh_repos_v5";
    const apply = (n) => {
      if (typeof n === "number" && n > 0) {
        const el = document.getElementById("fig-repos");
        if (el) el.textContent = String(n);
      }
    };
    try {
      const c = JSON.parse(localStorage.getItem(key) || "null");
      if (c && Date.now() - c.ts < 1800000) { apply(c.n); return; }
    } catch {}
    try {
      const r = await fetch(`https://api.github.com/users/${GITHUB_USER}`);
      if (!r.ok) return;
      const d = await r.json();
      apply(d.public_repos);
      try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), n: d.public_repos })); } catch {}
    } catch {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "t" || e.key === "T") toggleTheme();
    });

    bindCopyButtons();
    initHeatmap();
    syncRepoCount();
    drawPlum();

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawPlum, 240);
    });
  });
})();
