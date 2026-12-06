(() => {
  const EMAIL = "johnson@eoait.com";
  const GITHUB_USER = "johnson-0908";
  const THEMES = [
    { id: "dark", label: "暗青" },
    { id: "matrix", label: "磷绿" },
    { id: "light", label: "浅色" },
  ];
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer = null;
  let rainMode = false;
  let stats = { total: 190, pubRepos: 13, releases: 45, since: "2024", active: 65, streak: 7, maxDay: 10 };
  let switchHmMode = () => {};

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("visible"), 1800);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast("已复制");
    } catch {
      const a = document.createElement("textarea");
      a.value = text;
      a.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(a);
      a.select();
      try { document.execCommand("copy"); toast("已复制"); } catch { toast(text); }
      document.body.removeChild(a);
    }
  }

  /* 配色 */
  function setTheme(id) {
    const f = THEMES.find((t) => t.id === id) || THEMES[0];
    document.documentElement.setAttribute("data-theme", f.id);
    localStorage.setItem("jj_theme_v3", f.id);
    const lbl = document.getElementById("theme-label");
    if (lbl) lbl.textContent = f.label;
    return f;
  }

  function cycleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const i = THEMES.findIndex((t) => t.id === cur);
    return setTheme(THEMES[(i + 1) % THEMES.length].id);
  }

  /* 背景：星点连线 / 矩阵雨 */
  function setRain(on) {
    rainMode = Boolean(on);
    document.getElementById("rain-toggle")?.classList.toggle("active", rainMode);
  }

  function initBg() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || reduced) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, pts = [], drops = [];
    const glyphs = "01{}[]()=>go:ts".split("");
    const fs = 14;
    const mouse = { x: -9999, y: -9999 };
    let lastRain = 0, prevRain = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: w < 640 ? 14 : 28 }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24, vy: (Math.random() - 0.5) * 0.24,
        r: 1 + Math.random() * 0.9,
      }));
      drops = Array.from({ length: Math.ceil(w / fs) }, () => Math.random() * -(h / fs));
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });

    const loop = (ts) => {
      const cs = getComputedStyle(document.documentElement);
      if (rainMode !== prevRain) { ctx.clearRect(0, 0, w, h); prevRain = rainMode; }
      if (rainMode) {
        if (ts - lastRain > 55) {
          lastRain = ts;
          const isLight = document.documentElement.getAttribute("data-theme") === "light";
          ctx.fillStyle = isLight ? "rgba(246,248,251,0.16)" : "rgba(4,9,13,0.14)";
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = cs.getPropertyValue("--rain").trim() || "#22c55e";
          ctx.globalAlpha = isLight ? 0.18 : 0.22;
          ctx.font = `${fs}px ui-monospace, monospace`;
          for (let i = 0; i < drops.length; i++) {
            ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * fs, drops[i] * fs);
            if (drops[i] * fs > h && Math.random() > 0.975) drops[i] = 0;
            drops[i] += 0.8;
          }
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.clearRect(0, 0, w, h);
        const pRgb = cs.getPropertyValue("--p-rgb").trim() || "148,163,184";
        const lRgb = cs.getPropertyValue("--l-rgb").trim() || "56,189,248";
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${pRgb},0.22)`;
          ctx.fill();
          const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (md < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${lRgb},${((1 - md / 130) * 0.22).toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* 时钟 & 名字字符扰动 */
  function initClock() {
    const el = document.getElementById("sz-clock");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  function initScramble() {
    const el = document.getElementById("scramble-name");
    if (!el || reduced) return;
    const target = "Johnson";
    const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let t = null;
    const run = () => {
      let n = 0;
      clearInterval(t);
      t = setInterval(() => {
        el.textContent = target.split("").map((ch, i) => (i < n ? ch : pool[(Math.random() * pool.length) | 0])).join("");
        n += 0.5;
        if (n >= target.length) { el.textContent = target; clearInterval(t); }
      }, 26);
    };
    el.addEventListener("pointerenter", run);
  }

  /* 终端 */
  function initTerminal() {
    const body = document.getElementById("term-body");
    const input = document.getElementById("term-input");
    if (!body || !input) return;
    const hist = [];
    let hi = -1;
    const cmds = ["help", "neofetch", "whoami", "skills", "stats", "snake", "life", "matrix", "theme", "email", "date", "ls", "uname", "clear"];

    const addEcho = (c) => {
      const d = document.createElement("div");
      d.className = "term-line";
      d.innerHTML = `<span class="t-p">➜</span> <span class="t-d">~</span> <span class="t-c">${esc(c)}</span>`;
      body.appendChild(d);
    };
    const addOut = (html) => {
      const d = document.createElement("div");
      d.className = "term-line t-out";
      d.innerHTML = html;
      body.appendChild(d);
      body.scrollTop = body.scrollHeight;
    };

    const neofetch = () => {
      addOut(
        `<div class="neo-box">` +
          `<img class="neo-avatar" src="https://avatars.githubusercontent.com/u/178504069?v=4" alt="" />` +
          `<div class="neo-info">` +
            `<div><span class="t-hl">johnson</span>@<span class="t-ok">shenzhen</span></div>` +
            `<div><span class="k">名称</span>Johnson · JiangYongSheng</div>` +
            `<div><span class="k">位置</span>深圳 · UTC+8</div>` +
            `<div><span class="k">方向</span>全栈 · 桌面 · AI</div>` +
            `<div><span class="k">邮箱</span>${EMAIL}</div>` +
            `<div class="neo-sw">` +
              `<i style="background:#64748b"></i><i style="background:#fb7185"></i><i style="background:#34d399"></i>` +
              `<i style="background:#fbbf24"></i><i style="background:#38bdf8"></i><i style="background:#a78bfa"></i>` +
              `<i style="background:#818cf8"></i><i style="background:#e2e8f0"></i>` +
            `</div>` +
          `</div>` +
        `</div>`
      );
    };

    const run = (raw) => {
      const text = raw.trim();
      if (!text) return;
      hist.unshift(text);
      hi = -1;
      addEcho(text);
      const l = text.toLowerCase();
      if (l === "clear") { body.innerHTML = ""; return; }
      if (l.startsWith("echo ")) { addOut(esc(text.slice(5))); return; }
      switch (l) {
        case "help":
          addOut(
            `<span class="t-ok">neofetch</span>  <span class="t-ok">whoami</span>  <span class="t-ok">skills</span>  <span class="t-ok">stats</span>\n` +
            `<span class="t-ok">snake</span>     <span class="t-ok">life</span>    <span class="t-ok">matrix</span>  <span class="t-ok">theme</span>\n` +
            `<span class="t-ok">email</span>     <span class="t-ok">date</span>    <span class="t-ok">ls</span>      <span class="t-ok">clear</span>`
          );
          break;
        case "neofetch": neofetch(); break;
        case "whoami": addOut(`Johnson (JiangYongSheng) · 深圳 · 全栈 / 桌面 / AI`); break;
        case "skills":
          addOut(
            `TS / Vue   ██████████████░░░░\n` +
            `Go         █████████████░░░░░\n` +
            `Python     ██████████░░░░░░░░\n` +
            `Rust       ████████░░░░░░░░░░\n` +
            `C# / Java  ███████░░░░░░░░░░░`
          );
          break;
        case "stats":
          addOut(`提交 ${stats.total} · 活跃 ${stats.active}d · 连击 ${stats.streak}d · 峰值 ${stats.maxDay} · 发布 ${stats.releases} · 仓库 ${stats.pubRepos}`);
          break;
        case "snake":
          switchHmMode("snake");
          document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" });
          break;
        case "life":
          document.getElementById("life-widget")?.scrollIntoView({ behavior: "smooth", block: "center" });
          break;
        case "matrix":
          setRain(!rainMode);
          addOut(rainMode ? "matrix: on" : "matrix: off");
          break;
        case "theme": {
          const f = cycleTheme();
          addOut(`theme: ${f.label}`);
          break;
        }
        case "email":
          copy(EMAIL);
          addOut(EMAIL);
          break;
        case "date":
          addOut(new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false }));
          break;
        case "ls":
          addOut(`skills/  widgets/  contrib.json  index.html`);
          break;
        case "uname":
        case "uname -a":
          addOut(`static html/css/js · zero-build`);
          break;
        default:
          addOut(`<span class="t-err">not found: ${esc(text)}</span>`);
      }
    };

    addEcho("neofetch");
    neofetch();

    body.addEventListener("click", () => input.focus());
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { run(input.value); input.value = ""; }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hist.length) { hi = Math.min(hi + 1, hist.length - 1); input.value = hist[hi]; } }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (hi > 0) { hi--; input.value = hist[hi]; } else { hi = -1; input.value = ""; } }
      else if (e.key === "Tab") {
        e.preventDefault();
        const v = input.value.trim().toLowerCase();
        const m = v && cmds.find((c) => c.startsWith(v));
        if (m) input.value = m;
      }
    });
    document.querySelectorAll(".quick-cmd").forEach((b) =>
      b.addEventListener("click", () => run(b.getAttribute("data-cmd") || ""))
    );
  }

  /* 01 热力图 & 贪吃蛇 */
  function initHeatmapSnake() {
    const grid = document.getElementById("heatmap-grid");
    const tip = document.getElementById("hm-tooltip");
    const hmStage = document.getElementById("heatmap-stage");
    const snStage = document.getElementById("snake-stage");
    const btns = document.querySelectorAll("[data-hm-mode]");

    const renderHm = (weeks) => {
      if (!grid) return;
      grid.innerHTML = "";
      let active = 0, maxD = 0, best = 0, cur = 0;
      const frag = document.createDocumentFragment();
      weeks.forEach((w) => {
        const col = document.createElement("div");
        col.className = "hm-col";
        w.forEach(([date, count, lvl]) => {
          if (count > 0) { active++; cur++; best = Math.max(best, cur); } else cur = 0;
          if (count > maxD) maxD = count;
          const cell = document.createElement("div");
          cell.className = "hm-cell";
          cell.dataset.l = String(lvl);
          cell.addEventListener("pointerenter", () => { if (tip) tip.textContent = `${date} · ${count}`; });
          col.appendChild(cell);
        });
        frag.appendChild(col);
      });
      grid.appendChild(frag);
      grid.addEventListener("pointerleave", () => { if (tip) tip.textContent = `${stats.total} 次 · ${active} 天 · 连击 ${best} 天`; });
      stats.active = active; stats.streak = best; stats.maxDay = maxD;
      if (tip) tip.textContent = `${stats.total} 次 · ${active} 天 · 连击 ${best} 天`;
    };

    fetch("./contrib.json").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d || !Array.isArray(d.weeks)) return;
      stats.total = d.total ?? stats.total;
      stats.pubRepos = d.pubRepos ?? stats.pubRepos;
      stats.releases = d.releases ?? stats.releases;
      stats.since = d.since ?? stats.since;
      document.getElementById("stat-total").textContent = String(stats.total);
      document.getElementById("stat-rels").textContent = String(stats.releases);
      document.getElementById("stat-repos").textContent = String(stats.pubRepos);
      document.getElementById("stat-since").textContent = String(stats.since);
      renderHm(d.weeks);
    }).catch(() => {});

    const canvas = document.getElementById("snake-canvas");
    const ctx = canvas?.getContext("2d");
    const scoreEl = document.getElementById("snake-score");
    const bestEl = document.getElementById("snake-best");
    const COLS = 28, ROWS = 9, CELL = 28;
    let mode = "heatmap", snake = [], dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
    let food = { x: 18, y: 4 }, score = 0, over = false, timer = null;
    let best = Number(localStorage.getItem("jj_snake_best") || "0");
    if (bestEl) bestEl.textContent = String(best);

    const spawn = () => {
      const occ = new Set(snake.map((s) => `${s.x},${s.y}`));
      const free = [];
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if (!occ.has(`${x},${y}`)) free.push({ x, y });
      if (free.length) food = free[(Math.random() * free.length) | 0];
    };

    const draw = () => {
      if (!ctx) return;
      const cs = getComputedStyle(document.documentElement);
      const bg = cs.getPropertyValue("--bg-input").trim() || "#070b13";
      const cellC = cs.getPropertyValue("--lvl-0").trim() || "#131b29";
      const accent = cs.getPropertyValue("--accent").trim() || "#38bdf8";
      const green = cs.getPropertyValue("--lvl-4").trim() || "#39d353";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
      ctx.fillStyle = cellC;
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
        ctx.beginPath(); ctx.roundRect(x * CELL + 3, y * CELL + 3, CELL - 6, CELL - 6, 4); ctx.fill();
      }
      ctx.fillStyle = green;
      ctx.beginPath(); ctx.roundRect(food.x * CELL + 4, food.y * CELL + 4, CELL - 8, CELL - 8, 5); ctx.fill();
      for (let i = snake.length - 1; i >= 0; i--) {
        const s = snake[i], pad = i === 0 ? 2 : 4;
        ctx.fillStyle = i === 0 ? accent : green;
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.42, 0.94 - i * 0.025);
        ctx.beginPath(); ctx.roundRect(s.x * CELL + pad, s.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 6 : 4); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (over) {
        ctx.fillStyle = "rgba(0,0,0,0.52)";
        ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "600 16px ui-monospace, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`GAME OVER · ${score} (SPACE)`, (COLS * CELL) / 2, (ROWS * CELL) / 2 + 5);
      }
    };

    const reset = () => {
      snake = [{ x: 7, y: 4 }, { x: 6, y: 4 }, { x: 5, y: 4 }, { x: 4, y: 4 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 }; score = 0; over = false;
      if (scoreEl) scoreEl.textContent = "0";
      spawn(); draw();
    };

    const aiDir = () => {
      const h = snake[0], occ = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));
      const cands = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }].filter((d) => {
        if (d.x === -dir.x && d.y === -dir.y) return false;
        const nx = h.x + d.x, ny = h.y + d.y;
        return nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !occ.has(`${nx},${ny}`);
      });
      if (!cands.length) return dir;
      cands.sort((a, b) => (Math.abs(h.x + a.x - food.x) + Math.abs(h.y + a.y - food.y)) - (Math.abs(h.x + b.x - food.x) + Math.abs(h.y + b.y - food.y)));
      return cands[0];
    };

    const step = () => {
      if (over) return;
      dir = mode === "ai" ? aiDir() : nextDir;
      const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const occ = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));
      if (h.x < 0 || h.x >= COLS || h.y < 0 || h.y >= ROWS || occ.has(`${h.x},${h.y}`)) {
        if (mode === "ai") { reset(); return; }
        over = true; draw(); return;
      }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) {
        score++;
        if (scoreEl) scoreEl.textContent = String(score);
        if (mode === "snake" && score > best) { best = score; localStorage.setItem("jj_snake_best", String(best)); if (bestEl) bestEl.textContent = String(best); }
        spawn();
      } else snake.pop();
      draw();
    };

    const setDir = (dx, dy) => { if (mode === "snake" && !(dx === -dir.x && dy === -dir.y)) nextDir = { x: dx, y: dy }; };

    switchHmMode = (m) => {
      mode = m;
      btns.forEach((b) => b.classList.toggle("active", b.dataset.hmMode === m));
      clearInterval(timer);
      if (m === "heatmap") { hmStage?.classList.remove("hidden"); snStage?.classList.remove("active"); }
      else { hmStage?.classList.add("hidden"); snStage?.classList.add("active"); reset(); timer = setInterval(step, m === "ai" ? 90 : 125); }
    };

    btns.forEach((b) => b.addEventListener("click", () => switchHmMode(b.dataset.hmMode || "heatmap")));
    document.getElementById("snake-restart")?.addEventListener("click", reset);
    document.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => {
      const d = b.dataset.dir;
      if (d === "left") setDir(-1, 0); if (d === "right") setDir(1, 0);
      if (d === "up") setDir(0, -1); if (d === "down") setDir(0, 1);
    }));
    document.addEventListener("keydown", (e) => {
      if (mode !== "snake") return;
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") setDir(0, -1);
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") setDir(0, 1);
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setDir(-1, 0);
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setDir(1, 0);
      if (e.key === " " && over) reset();
    });
  }

  /* 02 康威生命游戏（可手绘/拖动 + 滑翔机） */
  function initGameOfLife() {
    const canvas = document.getElementById("life-canvas");
    const meta = document.getElementById("life-meta");
    const toggleBtn = document.getElementById("life-toggle");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const COLS = 40, ROWS = 20, SZ = 8;
    let grid = new Uint8Array(COLS * ROWS);
    let next = new Uint8Array(COLS * ROWS);
    let gen = 0, running = !reduced, drawing = false;

    const idx = (x, y) => ((y + ROWS) % ROWS) * COLS + ((x + COLS) % COLS);

    const randomize = () => {
      gen = 0;
      for (let i = 0; i < grid.length; i++) grid[i] = Math.random() < 0.28 ? 1 : 0;
      draw();
    };

    const seedGliders = () => {
      grid.fill(0); gen = 0;
      const g = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
      [[3, 3], [16, 2], [28, 7], [10, 12]].forEach(([ox, oy]) => g.forEach(([x, y]) => { grid[idx(ox + x, oy + y)] = 1; }));
      draw();
    };

    const draw = () => {
      const cs = getComputedStyle(document.documentElement);
      const bg = cs.getPropertyValue("--bg-input").trim() || "#070b13";
      const cellOff = cs.getPropertyValue("--lvl-0").trim() || "#131b29";
      const accent = cs.getPropertyValue("--accent").trim() || "#38bdf8";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, COLS * SZ, ROWS * SZ);
      let alive = 0;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const on = grid[y * COLS + x];
          if (on) alive++;
          ctx.fillStyle = on ? accent : cellOff;
          ctx.fillRect(x * SZ + 1, y * SZ + 1, SZ - 2, SZ - 2);
        }
      }
      if (meta) meta.textContent = `${gen} · ${alive}`;
    };

    const step = () => {
      let alive = 0;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const n =
            grid[idx(x - 1, y - 1)] + grid[idx(x, y - 1)] + grid[idx(x + 1, y - 1)] +
            grid[idx(x - 1, y)] + grid[idx(x + 1, y)] +
            grid[idx(x - 1, y + 1)] + grid[idx(x, y + 1)] + grid[idx(x + 1, y + 1)];
          const cur = grid[y * COLS + x];
          const v = cur ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
          next[y * COLS + x] = v;
          alive += v;
        }
      }
      [grid, next] = [next, grid];
      gen++;
      if (alive === 0) randomize();
      else draw();
    };

    const paint = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * COLS);
      const y = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
      if (x >= 0 && x < COLS && y >= 0 && y < ROWS) {
        grid[y * COLS + x] = 1;
        draw();
      }
    };

    canvas.addEventListener("pointerdown", (e) => { drawing = true; paint(e); });
    canvas.addEventListener("pointermove", (e) => { if (drawing) paint(e); });
    window.addEventListener("pointerup", () => { drawing = false; });

    toggleBtn?.addEventListener("click", () => {
      running = !running;
      toggleBtn.textContent = running ? "暂停" : "继续";
      toggleBtn.classList.toggle("active", running);
    });
    document.getElementById("life-rand")?.addEventListener("click", randomize);
    document.getElementById("life-glider")?.addEventListener("click", seedGliders);
    document.getElementById("life-clear")?.addEventListener("click", () => { grid.fill(0); gen = 0; running = false; if (toggleBtn) { toggleBtn.textContent = "继续"; toggleBtn.classList.remove("active"); } draw(); });

    randomize();
    setInterval(() => { if (running) step(); }, 180);
  }

  /* 03 番茄钟 */
  function initPomodoro() {
    const timeEl = document.getElementById("pomo-time");
    const progEl = document.getElementById("pomo-prog");
    const startBtn = document.getElementById("pomo-start");
    const resetBtn = document.getElementById("pomo-reset");
    const modeBtns = document.querySelectorAll("[data-pomo]");
    const CIRC = 326.73;

    let total = 25 * 60, left = total, running = false, timer = null;

    const render = () => {
      const m = String(Math.floor(left / 60)).padStart(2, "0");
      const s = String(left % 60).padStart(2, "0");
      if (timeEl) timeEl.textContent = `${m}:${s}`;
      if (progEl) progEl.setAttribute("stroke-dashoffset", String((CIRC * (1 - left / total)).toFixed(2)));
    };

    const stop = () => {
      running = false;
      clearInterval(timer);
      if (startBtn) { startBtn.textContent = "开始"; startBtn.classList.add("active"); }
    };

    startBtn?.addEventListener("click", () => {
      if (running) { stop(); return; }
      if (left <= 0) left = total;
      running = true;
      startBtn.textContent = "暂停";
      timer = setInterval(() => {
        left--;
        render();
        if (left <= 0) { stop(); toast("计时结束"); }
      }, 1000);
    });

    resetBtn?.addEventListener("click", () => { stop(); left = total; render(); });
    modeBtns.forEach((b) => b.addEventListener("click", () => {
      stop();
      total = Number(b.dataset.pomo || 25) * 60;
      left = total;
      modeBtns.forEach((x) => x.classList.toggle("active", x === b));
      render();
    }));
    render();
  }

  /* 04 时间进度 */
  function initTimeProgress() {
    const dm = document.getElementById("date-meta");
    const update = () => {
      const now = new Date();
      if (dm) dm.textContent = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const sd = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const wd = (now.getDay() + 6) % 7;
      const sw = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd);
      const sm = new Date(now.getFullYear(), now.getMonth(), 1);
      const em = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const sy = new Date(now.getFullYear(), 0, 1);
      const ey = new Date(now.getFullYear() + 1, 0, 1);

      const vals = [
        ["day", ((now - sd) / 86400000) * 100, 2],
        ["week", ((now - sw) / (7 * 86400000)) * 100, 2],
        ["month", ((now - sm) / (em - sm)) * 100, 2],
        ["year", ((now - sy) / (ey - sy)) * 100, 3],
      ];
      vals.forEach(([k, v, d]) => {
        const t = document.getElementById(`p-${k}`);
        const b = document.getElementById(`pb-${k}`);
        if (t) t.textContent = `${v.toFixed(d)}%`;
        if (b) b.style.width = `${v.toFixed(2)}%`;
      });
    };
    update();
    setInterval(update, 1000);
  }

  /* 05 打字测速 */
  function initTyping() {
    const disp = document.getElementById("type-display");
    const inp = document.getElementById("type-input");
    const wpmEl = document.getElementById("type-wpm");
    const accEl = document.getElementById("type-acc");
    const timeEl = document.getElementById("type-time");
    if (!disp || !inp) return;

    const list = [
      'git commit -m "fix: handle retry edge case"',
      "docker compose up -d --build",
      "go test -v -race ./...",
      "pnpm run build && ls -lh dist",
      "curl -sI https://github.com | head -n 5",
      "git log --oneline --graph -n 10",
    ];
    let i = 0, t0 = 0;

    const draw = (val = "") => {
      const s = list[i];
      let html = "";
      for (let k = 0; k < s.length; k++) {
        const ch = esc(s[k]);
        if (k < val.length) html += `<span class="${val[k] === s[k] ? "tc-ok" : "tc-err"}">${ch}</span>`;
        else if (k === val.length) html += `<span class="tc-cur">${ch}</span>`;
        else html += `<span class="tc-pend">${ch}</span>`;
      }
      disp.innerHTML = html;
    };

    const next = () => {
      i = (i + 1) % list.length; t0 = 0; inp.value = "";
      if (wpmEl) wpmEl.textContent = "0";
      if (accEl) accEl.textContent = "100%";
      if (timeEl) timeEl.textContent = "0.0s";
      draw("");
    };

    draw("");
    inp.addEventListener("input", () => {
      const s = list[i], v = inp.value;
      if (!t0 && v.length) t0 = performance.now();
      draw(v);
      let ok = 0;
      for (let k = 0; k < v.length; k++) if (v[k] === s[k]) ok++;
      const acc = v.length ? Math.round((ok / v.length) * 100) : 100;
      const sec = t0 ? Math.max(0.1, (performance.now() - t0) / 1000) : 0;
      const wpm = t0 ? Math.round((ok / 5) / (sec / 60)) : 0;
      if (wpmEl) wpmEl.textContent = String(wpm);
      if (accEl) accEl.textContent = `${acc}%`;
      if (timeEl) timeEl.textContent = `${sec.toFixed(1)}s`;
      if (v === s) { toast(`${wpm} WPM · ${acc}%`); setTimeout(next, 700); }
    });
    document.getElementById("type-next")?.addEventListener("click", () => { next(); inp.focus(); });
  }

  /* 06 工具 */
  function initTools() {
    const tabs = document.querySelectorAll("[data-tool-tab]");
    const panels = document.querySelectorAll("[data-tool-panel]");
    tabs.forEach((b) => b.addEventListener("click", () => {
      tabs.forEach((x) => x.classList.toggle("active", x === b));
      panels.forEach((p) => p.classList.toggle("active", p.dataset.toolPanel === b.dataset.toolTab));
    }));

    const pwText = document.getElementById("pw-text");
    const pwLen = document.getElementById("pw-len");
    const pwLenVal = document.getElementById("pw-len-val");
    const pwSym = document.getElementById("pw-sym");
    const genPw = () => {
      const len = Number(pwLen?.value || 16);
      if (pwLenVal) pwLenVal.textContent = String(len);
      const base = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const chars = pwSym?.checked ? base + "!@#$%^&*_-+=" : base;
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      let out = "";
      for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length];
      if (pwText) pwText.textContent = out;
    };
    genPw();
    pwLen?.addEventListener("input", genPw);
    pwSym?.addEventListener("change", genPw);
    document.getElementById("pw-gen")?.addEventListener("click", genPw);
    document.getElementById("pw-copy")?.addEventListener("click", () => pwText?.textContent && copy(pwText.textContent));

    const tsSec = document.getElementById("ts-sec");
    const tsMs = document.getElementById("ts-ms");
    const tsIn = document.getElementById("ts-input");
    const tsOut = document.getElementById("ts-out");
    const tickTs = () => { const n = Date.now(); if (tsSec) tsSec.textContent = String(Math.floor(n / 1000)); if (tsMs) tsMs.textContent = String(n); };
    tickTs(); setInterval(tickTs, 1000);
    document.getElementById("ts-sec-btn")?.addEventListener("click", () => copy(tsSec.textContent));
    document.getElementById("ts-ms-btn")?.addEventListener("click", () => copy(tsMs.textContent));
    tsIn?.addEventListener("input", () => {
      const v = tsIn.value.trim();
      if (!v) { tsOut.textContent = "—"; return; }
      if (/^\d{10,13}$/.test(v)) {
        const ms = v.length === 10 ? Number(v) * 1000 : Number(v);
        tsOut.textContent = new Date(ms).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false });
      } else {
        const p = Date.parse(v.replace(/-/g, "/"));
        tsOut.textContent = Number.isNaN(p) ? "无效格式" : `${Math.floor(p / 1000)} / ${p}`;
      }
    });

    const bIn = document.getElementById("b64-input");
    const bOut = document.getElementById("b64-out");
    document.getElementById("b64-enc")?.addEventListener("click", () => {
      try {
        let bin = "";
        new TextEncoder().encode(bIn.value).forEach((b) => { bin += String.fromCharCode(b); });
        bOut.textContent = btoa(bin);
      } catch { bOut.textContent = "错误"; }
    });
    document.getElementById("b64-dec")?.addEventListener("click", () => {
      try {
        const bin = atob(bIn.value.trim());
        bOut.textContent = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
      } catch { bOut.textContent = "无效 Base64"; }
    });
    document.getElementById("b64-copy")?.addEventListener("click", () => {
      const t = bOut?.textContent || "";
      if (t && t !== "—") copy(t);
    });
  }

  /* 技术栈筛选 */
  function initStack() {
    const btns = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".stack-card");
    btns.forEach((b) => b.addEventListener("click", () => {
      const cat = b.dataset.filter;
      btns.forEach((x) => x.classList.toggle("active", x === b));
      cards.forEach((c) => {
        const ok = cat === "all" || c.dataset.cat === cat;
        c.classList.toggle("dimmed", !ok);
        c.classList.toggle("highlighted", cat !== "all" && ok);
      });
    }));
  }

  /* 命令面板 + 快捷键 */
  function initCmd() {
    const bd = document.getElementById("cmd-backdrop");
    const inp = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");
    if (!bd || !inp || !list) return;

    const actions = [
      { label: "热力图", key: "heatmap", run: () => { switchHmMode("heatmap"); document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }); } },
      { label: "贪吃蛇", key: "snake", run: () => { switchHmMode("snake"); document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }); } },
      { label: "贪吃蛇（自动）", key: "ai", run: () => { switchHmMode("ai"); document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }); } },
      { label: "生命游戏", key: "life", run: () => document.getElementById("life-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }) },
      { label: "切换矩阵雨", key: "M", run: () => setRain(!rainMode) },
      { label: "切换配色", key: "T", run: () => cycleTheme() },
      { label: "聚焦终端", key: "term", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => document.getElementById("term-input")?.focus(), 160); } },
      { label: "复制邮箱", key: EMAIL, run: () => copy(EMAIL) },
      { label: "GitHub", key: "↗", run: () => window.open(`https://github.com/${GITHUB_USER}`, "_blank", "noopener") },
    ];
    let cur = actions, sel = 0;
    const close = () => bd.classList.remove("open");
    const open = () => { bd.classList.add("open"); inp.value = ""; sel = 0; render(""); setTimeout(() => inp.focus(), 10); };

    const render = (q) => {
      const kw = q.trim().toLowerCase();
      cur = actions.filter((a) => a.label.toLowerCase().includes(kw) || a.key.toLowerCase().includes(kw));
      sel = Math.min(sel, Math.max(0, cur.length - 1));
      list.innerHTML = "";
      cur.forEach((a, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cmd-item" + (i === sel ? " selected" : "");
        btn.innerHTML = `<span>${a.label}</span><small>${a.key}</small>`;
        btn.addEventListener("click", () => { close(); a.run(); });
        list.appendChild(btn);
      });
    };

    document.getElementById("cmd-open-btn")?.addEventListener("click", open);
    bd.addEventListener("click", (e) => { if (e.target === bd) close(); });
    inp.addEventListener("input", () => { sel = 0; render(inp.value); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, cur.length); render(inp.value); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + cur.length) % Math.max(1, cur.length); render(inp.value); }
      if (e.key === "Enter" && cur[sel]) { close(); cur[sel].run(); }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); bd.classList.contains("open") ? close() : open(); return; }
      if (e.key === "Escape" && bd.classList.contains("open")) { close(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "/") { e.preventDefault(); open(); }
      else if (e.key === "t" || e.key === "T") cycleTheme();
      else if (e.key === "m" || e.key === "M") setRain(!rainMode);
    });
  }

  async function hydrateRepos() {
    const k = "jj_gh_repos_v3";
    const apply = (n) => { if (typeof n === "number" && n > 0) { stats.pubRepos = n; const el = document.getElementById("stat-repos"); if (el) el.textContent = String(n); } };
    try { const c = JSON.parse(localStorage.getItem(k) || "null"); if (c && Date.now() - c.ts < 1800000) { apply(c.n); return; } } catch {}
    try {
      const r = await fetch(`https://api.github.com/users/${GITHUB_USER}`);
      if (!r.ok) return;
      const d = await r.json();
      apply(d.public_repos);
      try { localStorage.setItem(k, JSON.stringify({ ts: Date.now(), n: d.public_repos })); } catch {}
    } catch {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    setTheme(localStorage.getItem("jj_theme_v3") || "dark");
    document.getElementById("theme-toggle")?.addEventListener("click", cycleTheme);
    document.getElementById("rain-toggle")?.addEventListener("click", () => setRain(!rainMode));
    document.querySelectorAll("[data-copy-email]").forEach((b) => b.addEventListener("click", () => copy(EMAIL)));

    initBg();
    initClock();
    initScramble();
    initHeatmapSnake();
    initGameOfLife();
    initPomodoro();
    initTimeProgress();
    initTyping();
    initTools();
    initStack();
    initTerminal();
    initCmd();
    hydrateRepos();
  });
})();
