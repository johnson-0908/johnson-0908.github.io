(() => {
  const EMAIL = "johnson@eoait.com";
  const GITHUB_USER = "johnson-0908";
  const THEMES = [
    { id: "dark", label: "暗夜青" },
    { id: "matrix", label: "黑客绿" },
    { id: "light", label: "极简白" },
  ];
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer = null;
  let rainMode = false;
  let liveStats = { total: 190, pubRepos: 13, releases: 45, since: "2024", activeDays: 65, streak: 7, maxDay: 10 };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("visible"), 2400);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg || `已复制：${text}`);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        showToast(okMsg || `已复制：${text}`);
      } catch {
        showToast(`请手动复制：${text}`);
      }
      document.body.removeChild(area);
    }
  }

  function burstSparks(x, y, count = 12) {
    if (reducedMotion) return;
    const colors = ["#38bdf8", "#818cf8", "#34d399", "#fbbf24", "#a78bfa", "#fb7185"];
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "spark";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 28 + Math.random() * 44;
      dot.style.left = `${x - 3}px`;
      dot.style.top = `${y - 3}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 700);
    }
  }

  /* ========================================================================
     1. 三套极客配色（暗夜青 / 黑客绿 / 极简白）
     ======================================================================== */
  function setTheme(id, silent = false) {
    const found = THEMES.find((t) => t.id === id) || THEMES[0];
    document.documentElement.setAttribute("data-theme", found.id);
    localStorage.setItem("jj_theme_v3", found.id);
    const labelEl = document.getElementById("theme-label");
    if (labelEl) labelEl.textContent = found.label;
    if (!silent) showToast(`已切换配色：${found.label}`);
    return found;
  }

  function cycleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const idx = THEMES.findIndex((t) => t.id === cur);
    return setTheme(THEMES[(idx + 1) % THEMES.length].id);
  }

  /* ========================================================================
     2. 双模式背景画布：柔和粒子连线 <-> 黑客帝国代码雨
     ======================================================================== */
  function setRainMode(enabled, silent = false) {
    rainMode = Boolean(enabled);
    const btn = document.getElementById("rain-toggle");
    if (btn) btn.classList.toggle("active", rainMode);
    if (!silent) showToast(rainMode ? "代码雨已开启（按 M 关闭）" : "已切回柔和星点背景");
  }

  function initBgCanvas() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0;
    let particles = [];
    let drops = [];
    const glyphs = "01go{}[]()=>tsvue$_+-*/#".split("");
    const fontSize = 14;
    const mouse = { x: -9999, y: -9999 };
    let lastRain = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 640 ? 18 : 34;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 1.1 + Math.random() * 1.1,
      }));
      const cols = Math.ceil(w / fontSize);
      drops = Array.from({ length: cols }, () => Math.random() * -(h / fontSize));
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });

    let prevMode = false;
    const frame = (ts) => {
      const cs = getComputedStyle(document.documentElement);
      if (rainMode !== prevMode) {
        ctx.clearRect(0, 0, w, h);
        prevMode = rainMode;
      }

      if (rainMode) {
        if (ts - lastRain > 52) {
          lastRain = ts;
          const isLight = document.documentElement.getAttribute("data-theme") === "light";
          ctx.fillStyle = isLight ? "rgba(246, 248, 251, 0.14)" : "rgba(5, 10, 14, 0.12)";
          ctx.fillRect(0, 0, w, h);
          const color = cs.getPropertyValue("--rain-color").trim() || "#22c55e";
          ctx.fillStyle = color;
          ctx.globalAlpha = isLight ? 0.22 : 0.28;
          ctx.font = `${fontSize}px ui-monospace, monospace`;
          for (let i = 0; i < drops.length; i++) {
            const ch = glyphs[(Math.random() * glyphs.length) | 0];
            ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
            if (drops[i] * fontSize > h && Math.random() > 0.975) drops[i] = 0;
            drops[i] += 0.85;
          }
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.clearRect(0, 0, w, h);
        const pRgb = cs.getPropertyValue("--p-rgb").trim() || "148, 163, 184";
        const lRgb = cs.getPropertyValue("--l-rgb").trim() || "56, 189, 248";
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${pRgb}, 0.28)`;
          ctx.fill();
          const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (md < 140) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${lRgb}, ${((1 - md / 140) * 0.25).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
            if (d < 110) {
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = `rgba(${pRgb}, ${((1 - d / 110) * 0.09).toFixed(3)})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ========================================================================
     3. 深圳时钟 / 名字乱码解密特效 / 打字机副标题 / 卡片扫光
     ======================================================================== */
  function initClock() {
    const el = document.getElementById("sz-clock");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  function initScramble() {
    const el = document.getElementById("scramble-name");
    if (!el || reducedMotion) return;
    const target = "Johnson";
    const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*";
    let timer = null;
    const run = () => {
      let iter = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        el.textContent = target
          .split("")
          .map((ch, idx) => (idx < iter ? ch : pool[(Math.random() * pool.length) | 0]))
          .join("");
        iter += 0.45;
        if (iter >= target.length) {
          el.textContent = target;
          clearInterval(timer);
        }
      }, 28);
    };
    el.addEventListener("pointerenter", run);
    el.addEventListener("click", run);
  }

  function initHeroTyping() {
    const el = document.getElementById("typing-text");
    if (!el) return;
    const lines = ["写写全栈 Web 项目", "造点顺手的桌面小工具", "折腾 AI 辅助编程", "用脚本把重复活自动化"];
    if (reducedMotion) { el.textContent = lines[0]; return; }
    let i = 0, c = lines[0].length, del = false;
    el.textContent = lines[0];
    const step = () => {
      const s = lines[i];
      if (!del) {
        c++;
        el.textContent = s.slice(0, c);
        if (c >= s.length) { del = true; setTimeout(step, 1900); return; }
        setTimeout(step, 80);
      } else {
        c--;
        el.textContent = s.slice(0, c);
        if (c <= 0) { del = false; i = (i + 1) % lines.length; setTimeout(step, 300); return; }
        setTimeout(step, 38);
      }
    };
    setTimeout(() => { del = true; step(); }, 2000);
  }

  function initSheen() {
    if (reducedMotion) return;
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".sheen-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ========================================================================
     4. 交互式伪终端（支持命令 / 历史 / Tab 补全 / 快捷胶囊）
     ======================================================================== */
  const TERM_FORTUNES = [
    "今日宜：先跑单测再改代码；忌：周五 17:30 上线。",
    "没有哪一个 Bug 是重启解决不了的；如果有，那就看日志。",
    "代码写给半年后的自己看，变量名起清楚一点不吃亏。",
    "能用十行脚本解决的重复操作，就别手动点一百次。",
    "本地跑得好好的，线上先查环境变量和时区。",
    "需求还没说清楚之前，先别急着让 AI 狂写三千行。",
    "记得喝水、活动一下脖子，顺便 `git status` 一下。",
  ];

  let feedCoffeeFn = () => 1;
  let switchHmModeFn = () => {};

  function initTerminal() {
    const body = document.getElementById("term-body");
    const input = document.getElementById("term-input");
    if (!body || !input) return;

    const history = [];
    let histIdx = -1;
    const cmds = ["help", "neofetch", "whoami", "skills", "now", "stats", "fortune", "coffee", "matrix", "snake", "theme", "email", "date", "ls", "uname", "clear"];

    const scrollEnd = () => { body.scrollTop = body.scrollHeight; };

    const addEcho = (cmd) => {
      const p = document.createElement("div");
      p.className = "term-line term-cmd-echo";
      p.innerHTML = `<span class="p-arrow">➜</span> <span class="p-dir">~</span> <span class="p-cmd">${escapeHtml(cmd)}</span>`;
      body.appendChild(p);
    };

    const addOut = (html) => {
      const p = document.createElement("div");
      p.className = "term-line term-out";
      p.innerHTML = html;
      body.appendChild(p);
      scrollEnd();
    };

    const renderNeofetch = () => {
      addOut(
        `<div class="neo-box">` +
          `<img class="neo-avatar" src="https://avatars.githubusercontent.com/u/178504069?v=4" alt="头像" />` +
          `<div class="neo-info">` +
            `<div><span class="hl">johnson</span>@<span class="ok">shenzhen</span></div>` +
            `<div><span class="k">称呼</span>Johnson (JiangYongSheng)</div>` +
            `<div><span class="k">坐标</span>广东 · 深圳 (UTC+8)</div>` +
            `<div><span class="k">方向</span>全栈 Web · 桌面工具 · AI</div>` +
            `<div><span class="k">主力</span>Go / TS / Vue 3 / Python / Rust</div>` +
            `<div><span class="k">邮箱</span>johnson@eoait.com</div>` +
            `<div class="neo-swatches">` +
              `<i style="background:#64748b"></i><i style="background:#fb7185"></i><i style="background:#34d399"></i>` +
              `<i style="background:#fbbf24"></i><i style="background:#38bdf8"></i><i style="background:#a78bfa"></i>` +
              `<i style="background:#818cf8"></i><i style="background:#e2e8f0"></i>` +
            `</div>` +
          `</div>` +
        `</div>`
      );
    };

    const runCmd = (raw) => {
      const text = raw.trim();
      if (!text) return;
      history.unshift(text);
      histIdx = -1;
      addEcho(text);

      const lower = text.toLowerCase();
      if (lower === "clear" || lower === "cls") {
        body.innerHTML = "";
        return;
      }
      if (lower.startsWith("sudo")) {
        addOut(`<span class="warn">权限不足：手下留情，这主页刚装修好 😅</span>`);
        return;
      }
      if (lower.startsWith("echo ")) {
        addOut(escapeHtml(text.slice(5)));
        return;
      }
      switch (lower) {
        case "help":
        case "?":
          addOut(
            `<span class="hl">可用命令：</span>\n` +
            `  <span class="ok">neofetch</span>  展示个人名片       <span class="ok">whoami</span>    简短自我介绍\n` +
            `  <span class="ok">skills</span>    终端技术栈进度条   <span class="ok">now</span>       最近在折腾什么\n` +
            `  <span class="ok">stats</span>     GitHub 活跃数据    <span class="ok">fortune</span>   抽一句程序员签\n` +
            `  <span class="ok">coffee</span>    给桌宠喂一杯咖啡   <span class="ok">matrix</span>    开关代码雨背景\n` +
            `  <span class="ok">snake</span>     去玩贪吃蛇小游戏   <span class="ok">theme</span>     循环切换配色\n` +
            `  <span class="ok">email</span>     一键复制联系邮箱   <span class="ok">clear</span>     清空终端`
          );
          break;
        case "neofetch":
          renderNeofetch();
          break;
        case "whoami":
          addOut(`我是 <span class="hl">Johnson</span>（JiangYongSheng / @johnson-0908），坐标深圳。\n前后端都会写，平时爱做顺手的小工具，写代码讲究能跑、好改、少踩坑。`);
          break;
        case "skills":
          addOut(
            `<span class="hl">TypeScript / Vue</span>  [██████████████░░] 主力\n` +
            `<span class="ok">Go              </span>  [█████████████░░░] 主力\n` +
            `<span class="warn">Python          </span>  [██████████░░░░░░] 常用\n` +
            `<span class="hl">Rust / Tauri    </span>  [████████░░░░░░░░] 桌面\n` +
            `<span class="hl">C# / Java       </span>  [███████░░░░░░░░░] 客户端\n` +
            `<span class="ok">Docker / 1Panel </span>  [████████████░░░░] 部署`
          );
          break;
        case "now":
          addOut(
            `<span class="ok">[进行中]</span> Go + Vue 3 / Nuxt 全栈应用\n` +
            `<span class="ok">[进行中]</span> 桌面端打包与 GitHub OTA 自动更新\n` +
            `<span class="ok">[进行中]</span> AI 辅助编程工作流与自动化脚本`
          );
          break;
        case "stats":
          addOut(
            `近一年提交：<span class="ok">${liveStats.total}</span> 次（活跃 ${liveStats.activeDays} 天 · 最长连击 ${liveStats.streak} 天）\n` +
            `公开仓库：<span class="hl">${liveStats.pubRepos}</span> 个 · 累计发布：<span class="warn">${liveStats.releases}</span> 个版本 · 加入年份：${liveStats.since}`
          );
          break;
        case "fortune":
          addOut(`🎲 ${TERM_FORTUNES[(Math.random() * TERM_FORTUNES.length) | 0]}`);
          break;
        case "coffee": {
          const total = feedCoffeeFn();
          addOut(
            `<span class="warn">    ( (</span>\n` +
            `<span class="warn">     ) )</span>   已给像素小猫续上一杯热咖啡！\n` +
            `  ........  累计投喂：<span class="ok">${total}</span> 杯（敲代码速度 UP）\n` +
            `  |      |]\n` +
            `  \\______/`
          );
          break;
        }
        case "matrix":
          setRainMode(!rainMode);
          addOut(rainMode ? `<span class="ok">✓ 黑客帝国代码雨已启动。再输入 matrix 可关闭。</span>` : `已关闭代码雨，切回柔和星点背景。`);
          break;
        case "snake":
          switchHmModeFn("snake");
          document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" });
          addOut(`<span class="ok">🐍 已切到贪吃蛇模式，用方向键或 WASD 开玩！</span>`);
          break;
        case "theme": {
          const t = cycleTheme();
          addOut(`已切换配色为：<span class="hl">${t.label}</span>`);
          break;
        }
        case "email":
          copyText(EMAIL, `已复制邮箱：${EMAIL}`);
          addOut(`联系邮箱：<span class="hl">${EMAIL}</span>（已复制到剪贴板）`);
          break;
        case "ls":
        case "ls -la":
          addOut(`<span class="hl">about.txt</span>   <span class="hl">now.log</span>   <span class="ok">skills/</span>   <span class="warn">widgets/</span>   contact.md`);
          break;
        case "date":
          addOut(new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false }) + " (深圳 UTC+8)");
          break;
        case "uname":
        case "uname -a":
          addOut(`GeekHome 3.0 shenzhen x86_64 Pure-HTML/CSS/JS Zero-Build`);
          break;
        default:
          addOut(`<span class="err">zsh: command not found: ${escapeHtml(text)}</span>（输入 <span class="ok">help</span> 查看可用命令）`);
      }
    };

    // 开屏默认输出精简 neofetch
    addEcho("neofetch --zh");
    renderNeofetch();
    addOut(`<span style="color:var(--text-dim)">输入 help 查看命令，或直接点下方快捷标签。</span>`);

    body.addEventListener("click", () => input.focus());

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        runCmd(input.value);
        input.value = "";
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (history.length > 0) {
          histIdx = Math.min(histIdx + 1, history.length - 1);
          input.value = history[histIdx];
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histIdx > 0) {
          histIdx--;
          input.value = history[histIdx];
        } else {
          histIdx = -1;
          input.value = "";
        }
      } else if (e.key === "Tab") {
        e.preventDefault();
        const v = input.value.trim().toLowerCase();
        if (!v) return;
        const match = cmds.find((c) => c.startsWith(v));
        if (match) input.value = match;
      }
    });

    document.querySelectorAll(".quick-cmd").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = btn.getAttribute("data-cmd");
        if (c) runCmd(c);
      });
    });
  }

  /* ========================================================================
     5. 小组件 01：真实 53×7 提交热力图 × 可玩贪吃蛇（含 AI 自动巡航）
     ======================================================================== */
  function initHeatmapAndSnake() {
    const grid = document.getElementById("heatmap-grid");
    const tip = document.getElementById("hm-tooltip");
    const hmStage = document.getElementById("heatmap-stage");
    const snakeStage = document.getElementById("snake-stage");
    const modeBtns = document.querySelectorAll("[data-hm-mode]");

    const renderHeatmap = (weeks) => {
      if (!grid) return;
      grid.innerHTML = "";
      let active = 0, maxDay = 0, best = 0, cur = 0;
      const frag = document.createDocumentFragment();
      weeks.forEach((week) => {
        const col = document.createElement("div");
        col.className = "hm-col";
        week.forEach(([date, count, lvl]) => {
          if (count > 0) { active++; cur++; best = Math.max(best, cur); } else { cur = 0; }
          if (count > maxDay) maxDay = count;
          const cell = document.createElement("div");
          cell.className = "hm-cell";
          cell.setAttribute("data-l", String(lvl));
          cell.addEventListener("pointerenter", () => {
            if (tip) tip.textContent = count > 0 ? `${date} · 共 ${count} 次提交` : `${date} · 当天无公开/记录提交`;
          });
          col.appendChild(cell);
        });
        frag.appendChild(col);
      });
      grid.appendChild(frag);
      liveStats.activeDays = active;
      liveStats.streak = best;
      liveStats.maxDay = maxDay;
      if (tip) {
        tip.textContent = `近一年 ${liveStats.total} 次提交 · 活跃 ${active} 天 · 最长连击 ${best} 天 · 单日最高 ${maxDay} 次（悬浮格子看详情）`;
      }
    };

    // 拉取本地生成的真实 contrib.json
    fetch("./contrib.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.weeks)) return;
        liveStats.total = data.total ?? liveStats.total;
        liveStats.pubRepos = data.pubRepos ?? liveStats.pubRepos;
        liveStats.releases = data.releases ?? liveStats.releases;
        liveStats.since = data.since ?? liveStats.since;
        document.getElementById("stat-total").textContent = String(liveStats.total);
        document.getElementById("stat-rels").textContent = String(liveStats.releases);
        document.getElementById("stat-repos").textContent = String(liveStats.pubRepos);
        document.getElementById("stat-since").textContent = String(liveStats.since);
        renderHeatmap(data.weeks);
      })
      .catch(() => {
        if (tip) tip.textContent = "热力图数据加载中，点右上角可以直接玩贪吃蛇 🐍";
      });

    // 贪吃蛇游戏引擎（28x9）
    const canvas = document.getElementById("snake-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const scoreEl = document.getElementById("snake-score");
    const bestEl = document.getElementById("snake-best");
    const statusEl = document.getElementById("snake-status");
    const modeLabel = document.getElementById("snake-mode-label");
    const COLS = 28, ROWS = 9, CELL = 28;

    let currentMode = "heatmap"; // heatmap | snake | ai
    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 18, y: 4 };
    let score = 0;
    let bestScore = Number(localStorage.getItem("jj_snake_best") || "0");
    let gameOver = false;
    let tickTimer = null;

    if (bestEl) bestEl.textContent = String(bestScore);

    const spawnFood = () => {
      const occ = new Set(snake.map((s) => `${s.x},${s.y}`));
      const free = [];
      for (let x = 0; x < COLS; x++) {
        for (let y = 0; y < ROWS; y++) {
          if (!occ.has(`${x},${y}`)) free.push({ x, y });
        }
      }
      if (free.length === 0) return;
      food = free[(Math.random() * free.length) | 0];
    };

    const resetSnake = () => {
      snake = [{ x: 7, y: 4 }, { x: 6, y: 4 }, { x: 5, y: 4 }, { x: 4, y: 4 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      gameOver = false;
      if (scoreEl) scoreEl.textContent = "0";
      if (statusEl) statusEl.textContent = currentMode === "ai" ? "AI 自动巡航吃格子中..." : "吃掉发光绿色 Commit 格子！";
      spawnFood();
      drawSnake();
    };

    const drawSnake = () => {
      if (!ctx) return;
      const cs = getComputedStyle(document.documentElement);
      const bg = cs.getPropertyValue("--bg-input").trim() || "#080d17";
      const gridCol = cs.getPropertyValue("--lvl-0").trim() || "#141c2b";
      const accent = cs.getPropertyValue("--accent").trim() || "#38bdf8";
      const green = cs.getPropertyValue("--lvl-4").trim() || "#39d353";
      const rose = cs.getPropertyValue("--rose").trim() || "#fb7185";

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

      // 背景像素格
      ctx.fillStyle = gridCol;
      for (let x = 0; x < COLS; x++) {
        for (let y = 0; y < ROWS; y++) {
          ctx.beginPath();
          ctx.roundRect(x * CELL + 3, y * CELL + 3, CELL - 6, CELL - 6, 4);
          ctx.fill();
        }
      }

      // 食物（发光 Commit 格子）
      ctx.save();
      ctx.shadowColor = green;
      ctx.shadowBlur = 12;
      ctx.fillStyle = green;
      ctx.beginPath();
      ctx.roundRect(food.x * CELL + 4, food.y * CELL + 4, CELL - 8, CELL - 8, 5);
      ctx.fill();
      ctx.restore();

      // 蛇身
      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const pad = i === 0 ? 2 : 4;
        ctx.fillStyle = i === 0 ? accent : green;
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.42, 0.94 - i * 0.025);
        ctx.beginPath();
        ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 6 : 4);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.52)";
        ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
        ctx.fillStyle = rose;
        ctx.font = "bold 20px -apple-system, PingFang SC, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`撞到啦！本局得分 ${score}，点“重新开始”或按空格再来`, (COLS * CELL) / 2, (ROWS * CELL) / 2 + 6);
      }
    };

    const chooseAiDir = () => {
      const head = snake[0];
      const bodySet = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));
      const candidates = [
        { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
      ].filter((d) => {
        if (d.x === -dir.x && d.y === -dir.y) return false;
        const nx = head.x + d.x, ny = head.y + d.y;
        return nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !bodySet.has(`${nx},${ny}`);
      });
      if (candidates.length === 0) return dir;
      candidates.sort((a, b) => {
        const da = Math.abs(head.x + a.x - food.x) + Math.abs(head.y + a.y - food.y);
        const db = Math.abs(head.x + b.x - food.x) + Math.abs(head.y + b.y - food.y);
        return da - db;
      });
      return candidates[0];
    };

    const stepSnake = () => {
      if (gameOver) return;
      dir = currentMode === "ai" ? chooseAiDir() : nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const bodySet = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || bodySet.has(`${head.x},${head.y}`)) {
        if (currentMode === "ai") { resetSnake(); return; }
        gameOver = true;
        if (statusEl) statusEl.textContent = "撞墙/咬到自己了，按空格重开";
        drawSnake();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 1;
        if (scoreEl) scoreEl.textContent = String(score);
        if (currentMode === "snake" && score > bestScore) {
          bestScore = score;
          localStorage.setItem("jj_snake_best", String(bestScore));
          if (bestEl) bestEl.textContent = String(bestScore);
        }
        spawnFood();
      } else {
        snake.pop();
      }
      drawSnake();
    };

    const setDir = (dx, dy) => {
      if (currentMode !== "snake") return;
      if (dx === -dir.x && dy === -dir.y) return;
      nextDir = { x: dx, y: dy };
    };

    const switchMode = (mode) => {
      currentMode = mode;
      modeBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-hm-mode") === mode));
      clearInterval(tickTimer);
      if (mode === "heatmap") {
        hmStage?.classList.remove("hidden");
        snakeStage?.classList.remove("active");
      } else {
        hmStage?.classList.add("hidden");
        snakeStage?.classList.add("active");
        if (modeLabel) modeLabel.textContent = mode === "ai" ? "AI 自动" : "手动";
        resetSnake();
        tickTimer = setInterval(stepSnake, mode === "ai" ? 95 : 130);
      }
    };

    switchHmModeFn = switchMode;

    modeBtns.forEach((b) => b.addEventListener("click", () => switchMode(b.getAttribute("data-hm-mode") || "heatmap")));
    document.getElementById("snake-restart")?.addEventListener("click", resetSnake);
    document.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = btn.getAttribute("data-dir");
        if (d === "left") setDir(-1, 0);
        if (d === "right") setDir(1, 0);
        if (d === "up") setDir(0, -1);
        if (d === "down") setDir(0, 1);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (currentMode !== "snake") return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") setDir(0, -1);
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") setDir(0, 1);
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setDir(-1, 0);
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setDir(1, 0);
      if (e.key === " " && gameOver) resetSnake();
    });
  }

  /* ========================================================================
     6. 小组件 02：程序员老黄历
     ======================================================================== */
  function initFortune() {
    const ranks = ["上上签", "大吉", "中吉", "小吉", "稳中向好"];
    const goods = ["重构老代码", "补写单元测试", "整理 README", "备份数据库", "清理无用依赖", "给脚本加注释", "准点下班", "喝杯冰美式", "优化构建速度", "提交小粒度 PR"];
    const bads = ["周五傍晚发版", "不看 diff 直接推", "硬编码密码", "在生产环境调试", "熬夜改架构", "跳过本地验证", "同时开十个分支", "盲信 AI 不复核", "删库前不备份"];
    const langs = ["Go", "TypeScript", "Vue 3", "Python", "Rust", "SQL", "Bash"];
    const drinks = ["冰美式", "乌龙茶", "气泡水", "生椰拿铁", "无糖可乐", "白开水"];

    const rankEl = document.getElementById("fortune-rank");
    const dateEl = document.getElementById("fortune-date");
    const goodEl = document.getElementById("fortune-good");
    const badEl = document.getElementById("fortune-bad");
    const langEl = document.getElementById("fortune-lang");
    const drinkEl = document.getElementById("fortune-drink");

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (dateEl) dateEl.textContent = todayStr;

    const pick = (seed) => {
      let s = seed;
      const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
      const pickTwo = (arr) => {
        const i1 = (rand() * arr.length) | 0;
        let i2 = (rand() * arr.length) | 0;
        if (i2 === i1) i2 = (i1 + 1) % arr.length;
        return [arr[i1], arr[i2]];
      };
      if (rankEl) rankEl.textContent = ranks[(rand() * ranks.length) | 0];
      if (goodEl) goodEl.innerHTML = pickTwo(goods).map((x) => `<li>· ${x}</li>`).join("");
      if (badEl) badEl.innerHTML = pickTwo(bads).map((x) => `<li>· ${x}</li>`).join("");
      if (langEl) langEl.textContent = langs[(rand() * langs.length) | 0];
      if (drinkEl) drinkEl.textContent = drinks[(rand() * drinks.length) | 0];
    };

    const baseSeed = Number(todayStr.replace(/-/g, ""));
    pick(baseSeed);

    document.getElementById("fortune-reroll")?.addEventListener("click", () => {
      pick((Math.random() * 999999) | 0);
      showToast("已重新抽了一签 🎲");
    });
  }

  /* ========================================================================
     7. 小组件 03：像素敲代码小猫（眼球跟随鼠标 + 投喂咖啡 + 摸鱼模式）
     ======================================================================== */
  function initPet() {
    const stage = document.getElementById("pet-stage");
    const pupils = document.getElementById("pet-pupils");
    const bubble = document.getElementById("pet-bubble");
    const countEl = document.getElementById("coffee-count");
    const sleepBtn = document.getElementById("pet-sleep");
    if (!stage) return;

    let coffees = Number(localStorage.getItem("jj_coffee_count") || "0");
    let sleeping = false;
    let boostTimer = null;
    if (countEl) countEl.textContent = String(coffees);

    const lines = ["咖啡续命成功！敲得飞快 ⚡", "谢谢投喂，今天少写两个 Bug", "冰美式到位，开始重构！", "好喝！手速 +50%"];

    const feed = (x, y) => {
      coffees += 1;
      localStorage.setItem("jj_coffee_count", String(coffees));
      if (countEl) countEl.textContent = String(coffees);
      if (sleeping) {
        sleeping = false;
        stage.classList.remove("sleep");
        if (sleepBtn) sleepBtn.textContent = "切摸鱼模式";
      }
      stage.style.setProperty("--paw-speed", "0.16s");
      if (bubble) bubble.textContent = lines[(coffees - 1) % lines.length];
      clearTimeout(boostTimer);
      boostTimer = setTimeout(() => {
        stage.style.setProperty("--paw-speed", "0.42s");
        if (!sleeping && bubble) bubble.textContent = "认真写代码中... 👀";
      }, 4500);
      if (x && y) burstSparks(x, y, 8);
      return coffees;
    };

    feedCoffeeFn = () => feed();

    document.getElementById("pet-feed")?.addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      feed(e.clientX || r.left + r.width / 2, e.clientY || r.top);
      showToast(`已投喂第 ${coffees} 杯咖啡 ☕`);
    });

    sleepBtn?.addEventListener("click", () => {
      sleeping = !sleeping;
      stage.classList.toggle("sleep", sleeping);
      sleepBtn.textContent = sleeping ? "叫醒写代码" : "切摸鱼模式";
      if (bubble) bubble.textContent = sleeping ? "戴上墨镜，先摸会儿鱼 Zzz" : "醒了醒了，继续敲代码！";
    });

    if (!reducedMotion && pupils) {
      window.addEventListener("pointermove", (e) => {
        if (sleeping) return;
        const r = stage.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 260));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 220));
        pupils.setAttribute("transform", `translate(${(dx * 2.4).toFixed(2)}, ${(dy * 2.0).toFixed(2)})`);
      });
    }
  }

  /* ========================================================================
     8. 小组件 04：实时时间进度条 & 公开仓库数同步
     ======================================================================== */
  function initTimeProgress() {
    const pDay = document.getElementById("p-day");
    const pWeek = document.getElementById("p-week");
    const pMonth = document.getElementById("p-month");
    const pYear = document.getElementById("p-year");
    const pbDay = document.getElementById("pb-day");
    const pbWeek = document.getElementById("pb-week");
    const pbMonth = document.getElementById("pb-month");
    const pbYear = document.getElementById("pb-year");
    const wkBadge = document.getElementById("weekend-badge");

    const update = () => {
      const now = new Date();
      const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const dayPct = ((now - startDay) / 86400000) * 100;

      const wd = (now.getDay() + 6) % 7; // 周一=0
      const startWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd);
      const weekPct = ((now - startWeek) / (7 * 86400000)) * 100;

      const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const monthPct = ((now - startMonth) / (endMonth - startMonth)) * 100;

      const startYear = new Date(now.getFullYear(), 0, 1);
      const endYear = new Date(now.getFullYear() + 1, 0, 1);
      const yearPct = ((now - startYear) / (endYear - startYear)) * 100;

      if (pDay) pDay.textContent = `${dayPct.toFixed(2)}%`;
      if (pWeek) pWeek.textContent = `${weekPct.toFixed(2)}%`;
      if (pMonth) pMonth.textContent = `${monthPct.toFixed(2)}%`;
      if (pYear) pYear.textContent = `${yearPct.toFixed(3)}%`;
      if (pbDay) pbDay.style.width = `${dayPct.toFixed(2)}%`;
      if (pbWeek) pbWeek.style.width = `${weekPct.toFixed(2)}%`;
      if (pbMonth) pbMonth.style.width = `${monthPct.toFixed(2)}%`;
      if (pbYear) pbYear.style.width = `${yearPct.toFixed(2)}%`;

      if (wkBadge) {
        wkBadge.textContent = wd >= 5 ? "周末快乐 🎉" : `距周末 ${5 - wd} 天`;
      }
    };
    update();
    setInterval(update, 1000);
  }

  /* ========================================================================
     9. 小组件 05：高频命令打字测速
     ======================================================================== */
  function initTypingGame() {
    const display = document.getElementById("type-display");
    const input = document.getElementById("type-input");
    const wpmEl = document.getElementById("type-wpm");
    const accEl = document.getElementById("type-acc");
    const timeEl = document.getElementById("type-time");
    if (!display || !input) return;

    const snippets = [
      'git commit -m "fix: handle retry edge case"',
      "docker compose up -d --build",
      "go test -v -race ./...",
      "pnpm run build && ls -lh dist",
      "ssh root@server -p 22",
      "curl -sI https://github.com | head -n 5",
      "git log --oneline --graph -n 10",
    ];
    let idx = 0;
    let startTs = 0;

    const renderTarget = (typed = "") => {
      const target = snippets[idx];
      let html = "";
      for (let i = 0; i < target.length; i++) {
        const ch = escapeHtml(target[i]);
        if (i < typed.length) {
          html += `<span class="${typed[i] === target[i] ? "tc-ok" : "tc-err"}">${ch}</span>`;
        } else if (i === typed.length) {
          html += `<span class="tc-cur">${ch}</span>`;
        } else {
          html += `<span class="tc-pend">${ch}</span>`;
        }
      }
      display.innerHTML = html;
    };

    const loadNext = () => {
      idx = (idx + 1) % snippets.length;
      startTs = 0;
      input.value = "";
      if (wpmEl) wpmEl.textContent = "0";
      if (accEl) accEl.textContent = "100%";
      if (timeEl) timeEl.textContent = "0.0s";
      renderTarget("");
    };

    renderTarget("");

    input.addEventListener("input", () => {
      const target = snippets[idx];
      const val = input.value;
      if (!startTs && val.length > 0) startTs = performance.now();
      renderTarget(val);

      let correct = 0;
      for (let i = 0; i < val.length; i++) {
        if (val[i] === target[i]) correct++;
      }
      const acc = val.length ? Math.round((correct / val.length) * 100) : 100;
      const elapsedSec = startTs ? Math.max(0.1, (performance.now() - startTs) / 1000) : 0;
      const wpm = startTs ? Math.round((correct / 5) / (elapsedSec / 60)) : 0;

      if (wpmEl) wpmEl.textContent = String(wpm);
      if (accEl) accEl.textContent = `${acc}%`;
      if (timeEl) timeEl.textContent = `${elapsedSec.toFixed(1)}s`;

      if (val === target) {
        const r = display.getBoundingClientRect();
        burstSparks(r.left + r.width / 2, r.top + r.height / 2, 14);
        showToast(`完成！手速 ${wpm} WPM · 准确率 ${acc}%`);
        setTimeout(loadNext, 900);
      }
    });

    document.getElementById("type-next")?.addEventListener("click", () => {
      loadNext();
      input.focus();
    });
  }

  /* ========================================================================
     10. 小组件 06：随手工具箱（密码生成 / 时间戳 / UTF-8 Base64）
     ======================================================================== */
  function initMiniTools() {
    const tabBtns = document.querySelectorAll("[data-tool-tab]");
    const panels = document.querySelectorAll("[data-tool-panel]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.getAttribute("data-tool-tab");
        tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
        panels.forEach((p) => p.classList.toggle("active", p.getAttribute("data-tool-panel") === t));
      });
    });

    // 密码生成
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
    document.getElementById("pw-copy")?.addEventListener("click", () => {
      if (pwText?.textContent) copyText(pwText.textContent, "已复制随机密码");
    });

    // 时间戳
    const tsSec = document.getElementById("ts-sec");
    const tsMs = document.getElementById("ts-ms");
    const tsInput = document.getElementById("ts-input");
    const tsOut = document.getElementById("ts-out");
    const tickTs = () => {
      const now = Date.now();
      if (tsSec) tsSec.textContent = String(Math.floor(now / 1000));
      if (tsMs) tsMs.textContent = String(now);
    };
    tickTs();
    setInterval(tickTs, 1000);
    document.getElementById("ts-sec-btn")?.addEventListener("click", () => copyText(tsSec.textContent, "已复制秒级时间戳"));
    document.getElementById("ts-ms-btn")?.addEventListener("click", () => copyText(tsMs.textContent, "已复制毫秒时间戳"));
    tsInput?.addEventListener("input", () => {
      const v = tsInput.value.trim();
      if (!v) { tsOut.textContent = "输入即可自动互转"; return; }
      if (/^\d{10,13}$/.test(v)) {
        const ms = v.length === 10 ? Number(v) * 1000 : Number(v);
        tsOut.textContent = new Date(ms).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false });
      } else {
        const parsed = Date.parse(v.replace(/-/g, "/"));
        tsOut.textContent = Number.isNaN(parsed) ? "格式无法识别，试试 1765000000" : `秒: ${Math.floor(parsed / 1000)} | 毫秒: ${parsed}`;
      }
    });

    // UTF-8 Base64
    const b64In = document.getElementById("b64-input");
    const b64Out = document.getElementById("b64-out");
    document.getElementById("b64-enc")?.addEventListener("click", () => {
      try {
        const bytes = new TextEncoder().encode(b64In.value);
        let bin = "";
        bytes.forEach((b) => { bin += String.fromCharCode(b); });
        b64Out.textContent = btoa(bin);
      } catch {
        b64Out.textContent = "编码失败";
      }
    });
    document.getElementById("b64-dec")?.addEventListener("click", () => {
      try {
        const bin = atob(b64In.value.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        b64Out.textContent = new TextDecoder().decode(bytes);
      } catch {
        b64Out.textContent = "无效的 Base64 字符串";
      }
    });
    document.getElementById("b64-copy")?.addEventListener("click", () => {
      const t = b64Out?.textContent || "";
      if (t && t !== "结果会显示在这里") copyText(t, "已复制 Base64 结果");
    });
  }

  /* ========================================================================
     11. 技术栈筛选 & 点击说明
     ======================================================================== */
  function initStack() {
    const notes = {
      Go: "主力后端语言，写接口、服务和命令行小工具，编译快部署省心。",
      Python: "写自动化脚本、数据处理和各种 AI 相关的小工具。",
      Rust: "做轻量桌面端（配合 Tauri）和偏性能的小程序时会用。",
      MySQL: "日常业务数据存储首选，配合事务和索引处理核心表。",
      Redis: "常用在缓存、会话状态和简单的分布式锁场景。",
      Kafka: "用于异步消息解耦和事件流转。",
      "REST API": "前后端分离项目的常规接口规范，讲究结构清晰、好联调。",
      "权限 / 2FA": "做管理后台时常用的角色权限隔离与 TOTP 双因素登录。",
      TypeScript: "写前端基本都会加上类型约束，改代码时心里更有底。",
      "Vue 3": "最顺手的前端框架，日常页面和后台控制台都在用。",
      Nuxt: "需要 SSR 或完整全栈前端项目结构时会用它。",
      Vite: "本地开发和打包构建，启动快，配置简单。",
      "Ant Design Vue": "搭中后台管理系统时常用，组件全、省时间。",
      "HTML / CSS": "像现在这个个人主页，就是原生手写零构建工具。",
      Tauri: "用前端页面套轻量桌面壳，安装包比传统方案小很多。",
      "C#": "写 Windows 桌面程序和工具维护时会用到。",
      "VB.NET": "维护和改造 .NET 老项目 / 桌面客户端源码时使用。",
      ".NET / WPF": "Windows 原生桌面界面开发。",
      "Java / Fabric": "折腾 Minecraft 模组开发时使用。",
      "OTA 更新": "用 GitHub Releases + manifest 清单给桌面端做自动更新。",
      Docker: "本地起环境和线上部署基本都靠 Docker Compose 一把搞定。",
      Nginx: "做静态站点托管、反向代理和 HTTPS 转发。",
      Linux: "日常服务器运行环境，配合脚本做自动化维护。",
      "GitHub Actions": "提交代码后自动构建、打包客户端并发布 Release。",
      "1Panel": "管服务器基础环境挺方便，也会自己写小面板配合它用。",
      "AI 编程": "日常用大模型提效，自己把关需求边界、结构和验收。",
    };

    const filterBtns = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".stack-card");
    const chips = document.querySelectorAll(".chip-btn");
    const box = document.getElementById("skill-note");
    const tag = document.getElementById("skill-note-tag");
    const text = document.getElementById("skill-note-text");

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        cards.forEach((c) => {
          const ok = cat === "all" || c.getAttribute("data-cat") === cat;
          c.classList.toggle("dimmed", !ok);
          c.classList.toggle("highlighted", cat !== "all" && ok);
        });
      });
    });

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const name = chip.textContent.trim();
        const active = chip.classList.contains("selected");
        chips.forEach((c) => c.classList.remove("selected"));
        if (active) {
          box?.classList.remove("active");
          if (tag) tag.textContent = "cat";
          if (text) text.textContent = "点上面任意一个标签，看看平时主要拿它做什么。";
          return;
        }
        chip.classList.add("selected");
        box?.classList.add("active");
        if (tag) tag.textContent = name;
        if (text) text.textContent = notes[name] || "日常开发常用工具。";
      });
    });
  }

  /* ========================================================================
     12. Ctrl+K / "/" 命令面板 + Konami Code 彩蛋 + GitHub 同步
     ======================================================================== */
  function initCommandPalette() {
    const backdrop = document.getElementById("cmd-backdrop");
    const input = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");
    if (!backdrop || !input || !list) return;

    const actions = [
      { label: "🐍 开始玩贪吃蛇小游戏", key: "snake", run: () => { switchHmModeFn("snake"); document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }); } },
      { label: "🤖 看 AI 自动玩贪吃蛇", key: "ai", run: () => { switchHmModeFn("ai"); document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }); } },
      { label: "🟩 查看近一年提交热力图", key: "heatmap", run: () => { switchHmModeFn("heatmap"); document.getElementById("snake-widget")?.scrollIntoView({ behavior: "smooth", block: "center" }); } },
      { label: "🌧️ 开关黑客帝国代码雨", key: "M", run: () => setRainMode(!rainMode) },
      { label: "🎨 切换终端配色（暗夜青/黑客绿/极简白）", key: "T", run: () => cycleTheme() },
      { label: "☕ 给像素小猫投喂一杯咖啡", key: "coffee", run: () => { const n = feedCoffeeFn(); showToast(`已投喂第 ${n} 杯咖啡 ☕`); } },
      { label: "🎲 重抽今日程序员黄历", key: "fortune", run: () => document.getElementById("fortune-reroll")?.click() },
      { label: "⌨️ 聚焦到伪终端敲命令", key: "term", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => document.getElementById("term-input")?.focus(), 200); } },
      { label: "📋 复制联系邮箱 (johnson@eoait.com)", key: "email", run: () => copyText(EMAIL, `已复制邮箱：${EMAIL}`) },
      { label: "↗ 打开 GitHub 主页", key: "github", run: () => window.open(`https://github.com/${GITHUB_USER}`, "_blank", "noopener") },
    ];

    let filtered = actions;
    let sel = 0;

    const close = () => backdrop.classList.remove("open");
    const open = () => {
      backdrop.classList.add("open");
      input.value = "";
      sel = 0;
      render("");
      setTimeout(() => input.focus(), 10);
    };

    const render = (q) => {
      const kw = q.trim().toLowerCase();
      filtered = actions.filter((a) => a.label.toLowerCase().includes(kw) || a.key.toLowerCase().includes(kw));
      sel = Math.min(sel, Math.max(0, filtered.length - 1));
      list.innerHTML = "";
      if (filtered.length === 0) {
        list.innerHTML = `<div style="padding:14px;text-align:center;color:var(--text-dim);font-size:12.5px;">没找到匹配命令</div>`;
        return;
      }
      filtered.forEach((a, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cmd-item" + (i === sel ? " selected" : "");
        btn.innerHTML = `<span>${a.label}</span><small>${a.key}</small>`;
        btn.addEventListener("click", () => { close(); a.run(); });
        list.appendChild(btn);
      });
    };

    document.getElementById("cmd-open-btn")?.addEventListener("click", open);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    input.addEventListener("input", () => { sel = 0; render(input.value); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); render(input.value); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); render(input.value); }
      if (e.key === "Enter" && filtered[sel]) { close(); filtered[sel].run(); }
    });

    // 全局快捷键 + Konami 彩蛋
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let kPos = 0;

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        backdrop.classList.contains("open") ? close() : open();
        return;
      }
      if (e.key === "Escape" && backdrop.classList.contains("open")) { close(); return; }

      if (e.key.toLowerCase() === konami[kPos].toLowerCase()) {
        kPos++;
        if (kPos === konami.length) {
          kPos = 0;
          setTheme("matrix", true);
          setRainMode(true, true);
          burstSparks(window.innerWidth / 2, window.innerHeight / 3, 24);
          showToast("🎉 解锁 Konami 彩蛋：黑客绿 + 代码雨已拉满！");
        }
      } else {
        kPos = 0;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "/") { e.preventDefault(); open(); }
      else if (e.key === "t" || e.key === "T") cycleTheme();
      else if (e.key === "m" || e.key === "M") setRainMode(!rainMode);
    });
  }

  function initWave() {
    const btn = document.getElementById("wave-btn");
    const el = document.getElementById("wave-count");
    if (!btn || !el) return;
    let n = Number(localStorage.getItem("jj_wave_count") || "0");
    el.textContent = String(n);
    const msgs = ["收到啦，祝今天代码一把过 ✨", "你好呀，欢迎随便玩玩终端和贪吃蛇～", "多谢打招呼，有事欢迎发邮件！", "祝今天不加班、零线上 Bug 🚀"];
    btn.addEventListener("click", (e) => {
      n++;
      localStorage.setItem("jj_wave_count", String(n));
      el.textContent = String(n);
      const r = btn.getBoundingClientRect();
      burstSparks(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, 12);
      showToast(msgs[(n - 1) % msgs.length]);
    });
  }

  async function hydrateRepos() {
    const key = "jj_gh_repos_v3";
    const apply = (num) => {
      if (typeof num === "number" && num > 0) {
        liveStats.pubRepos = num;
        const el = document.getElementById("stat-repos");
        if (el) el.textContent = String(num);
      }
    };
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const c = JSON.parse(raw);
        if (Date.now() - c.ts < 1800000) { apply(c.n); return; }
      }
    } catch { /* ignore */ }
    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}`);
      if (!res.ok) return;
      const d = await res.json();
      apply(d.public_repos);
      try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), n: d.public_repos })); } catch { /* ignore */ }
    } catch { /* ignore */ }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setTheme(localStorage.getItem("jj_theme_v3") || "dark", true);
    document.getElementById("theme-toggle")?.addEventListener("click", cycleTheme);
    document.getElementById("rain-toggle")?.addEventListener("click", () => setRainMode(!rainMode));
    document.querySelectorAll("[data-copy-email]").forEach((b) =>
      b.addEventListener("click", () => copyText(EMAIL, `已复制邮箱：${EMAIL}`))
    );

    initBgCanvas();
    initClock();
    initScramble();
    initHeroTyping();
    initSheen();
    initPet();
    initHeatmapAndSnake();
    initFortune();
    initTimeProgress();
    initTypingGame();
    initMiniTools();
    initStack();
    initTerminal();
    initWave();
    initCommandPalette();
    hydrateRepos();
  });
})();
