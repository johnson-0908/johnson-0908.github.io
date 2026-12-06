(() => {
  const EMAIL = "johnson@eoait.com";
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let contribData = null;
  let activeYear = "2026";

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("jj_theme_v5", theme);
    drawPlum();
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(cur === "light" ? "dark" : "light");
  }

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
        btn.textContent = "Copied";
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent = origin; }, 1600);
      });
    });
  }

  /* Subtle monochrome edge branches (stops automatically once drawn) */
  let plumRaf = 0;
  function drawPlum() {
    cancelAnimationFrame(plumRaf);
    const canvas = document.getElementById("plum-canvas");
    if (!canvas || reduced || window.innerWidth < 960) return;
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

    const spread = Math.PI / 10;
    const baseLen = 10;
    let queue = [];
    let steps = 0;
    const MAX_STEPS = 560;

    const step = (x, y, rad, depth) => {
      if (steps >= MAX_STEPS) return;
      const len = Math.random() * baseLen + 2.5;
      const nx = x + len * Math.cos(rad);
      const ny = y + len * Math.sin(rad);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      steps++;

      if (nx < -60 || nx > w + 60 || ny < -60 || ny > h + 60) return;
      const rate = depth < 4 ? 0.86 : 0.48;
      if (Math.random() < rate) queue.push(() => step(nx, ny, rad + Math.random() * spread, depth + 1));
      if (Math.random() < rate) queue.push(() => step(nx, ny, rad - Math.random() * spread, depth + 1));
    };

    queue = [
      () => step(0, h * (0.16 + Math.random() * 0.24), 0.14, 0),
      () => step(w, h * (0.44 + Math.random() * 0.28), Math.PI - 0.14, 0),
    ];

    let last = 0;
    const frame = (ts) => {
      if (ts - last > 34) {
        last = ts;
        const batch = queue;
        queue = [];
        for (let i = 0; i < batch.length; i++) {
          if (Math.random() < 0.5) queue.push(batch[i]);
          else batch[i]();
        }
      }
      if (queue.length > 0 && steps < MAX_STEPS) {
        plumRaf = requestAnimationFrame(frame);
      }
    };
    plumRaf = requestAnimationFrame(frame);
  }

  function renderYear(year) {
    if (!contribData || !contribData.years || !contribData.years[year]) return;
    activeYear = year;
    const yData = contribData.years[year];
    const weeks = yData.weeks || [];

    const grid = document.getElementById("hm-grid");
    const monthsRow = document.getElementById("hm-months");
    const mBars = document.getElementById("month-bars");
    const info = document.getElementById("hm-info");
    if (!grid) return;

    let active = 0, best = 0, cur = 0;
    const monthly = new Array(12).fill(0);
    const seenM = new Set();
    const mLabels = [];
    let lastCol = -10;

    grid.style.gridTemplateColumns = `repeat(${weeks.length || 53}, minmax(0, 1fr))`;
    const frag = document.createDocumentFragment();

    weeks.forEach((week, cIdx) => {
      if (week.length && week[0][0].startsWith(`${year}-`)) {
        const ym = week[0][0].slice(0, 7);
        if (!seenM.has(ym) && cIdx - lastCol >= 3) {
          seenM.add(ym);
          lastCol = cIdx;
          mLabels.push({ pct: (cIdx / weeks.length) * 100, text: MONTHS[Number(ym.slice(5, 7)) - 1] });
        }
      }

      const col = document.createElement("div");
      col.className = "hm-col";
      week.forEach(([date, count, lvl]) => {
        if (count > 0) {
          active++;
          cur++;
          if (cur > best) best = cur;
        } else {
          cur = 0;
        }
        if (date.startsWith(`${year}-`)) {
          monthly[Number(date.slice(5, 7)) - 1] += count;
        }
        const cell = document.createElement("div");
        cell.className = "hm-cell";
        cell.dataset.l = String(lvl);
        cell.addEventListener("pointerenter", () => {
          if (!info) return;
          const unit = count === 1 ? "contribution" : "contributions";
          info.textContent = count > 0 ? `${date} · ${count} ${unit}` : `${date} · No contributions`;
        });
        col.appendChild(cell);
      });
      frag.appendChild(col);
    });

    grid.innerHTML = "";
    grid.appendChild(frag);

    if (monthsRow) {
      monthsRow.innerHTML = mLabels
        .map((m) => `<span style="left:${m.pct.toFixed(2)}%">${m.text}</span>`)
        .join("");
    }

    const total = typeof yData.total === "number" ? yData.total : 0;
    const hasPrivate = Boolean(yData.hasPrivate);
    const scopeText = hasPrivate ? `${year} contributions` : `${year} public contributions`;
    const streakText = best === 1 ? "1 day" : `${best} days`;
    const defaultInfo = best > 0 ? `${year} overview · Longest streak ${streakText}` : `No public contributions in ${year}`;

    if (info) info.textContent = defaultInfo;
    grid.onpointerleave = () => { if (info) info.textContent = defaultInfo; };

    document.getElementById("fig-total").textContent = total.toLocaleString("en-US");
    document.getElementById("fig-total-lbl").textContent = scopeText;
    document.getElementById("fig-days").textContent = String(active);
    if (typeof contribData.releases === "number") {
      document.getElementById("fig-releases").textContent = String(contribData.releases);
    }
    if (typeof contribData.pubRepos === "number") {
      document.getElementById("fig-repos").textContent = String(contribData.pubRepos);
    }

    if (mBars) {
      const maxM = Math.max(...monthly, 1);
      mBars.innerHTML = monthly
        .map((val, i) => {
          const pct = val > 0 ? Math.max(8, Math.round((val / maxM) * 100)) : 0;
          const peak = val > 0 && val === maxM ? " peak" : "";
          const mLabel = MONTHS[i];
          return (
            `<div class="mbar-item" title="${mLabel} ${year}: ${val}">` +
              `<div class="mbar-top"><span>${mLabel}</span><b>${val > 0 ? val : ""}</b></div>` +
              `<div class="mbar-track"><div class="mbar-fill${peak}" style="width:${pct}%"></div></div>` +
            `</div>`
          );
        })
        .join("");
    }

    document.querySelectorAll("[data-year]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.year === year);
    });
  }

  function initActivity() {
    const hmBox = document.getElementById("hm-box");

    document.querySelectorAll("[data-palette]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.palette;
        hmBox?.classList.toggle("mono-mode", mode === "mono");
        document.querySelectorAll("[data-palette]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    document.querySelectorAll("[data-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.year) renderYear(btn.dataset.year);
      });
    });

    fetch("./contrib.json?v=8")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        contribData = data;
        renderYear(activeYear);
      })
      .catch(() => {});
  }

  function initStackFilter() {
    const card = document.getElementById("stack-card");
    const btns = document.querySelectorAll("[data-stack-mode]");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const coreOnly = btn.dataset.stackMode === "core";
        card?.classList.toggle("core-only", coreOnly);
        btns.forEach((b) => b.classList.toggle("active", b === btn));
      });
    });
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
    initActivity();
    initStackFilter();
    drawPlum();

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawPlum, 240);
    });
  });
})();
