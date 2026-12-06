(() => {
  const EMAIL = "johnson@eoait.com";
  const GITHUB_USER = "johnson-0908";
  const CACHE_KEY = "jj_gh_cache_v2";
  const CACHE_TTL_MS = 30 * 60 * 1000;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TYPING_PHRASES = [
    "写写全栈 Web 项目",
    "做点顺手的桌面小工具",
    "折腾 AI 辅助编程",
    "把重复的事情做成脚本",
  ];

  const SKILL_NOTES = {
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
    "HTML / CSS": "像现在这个个人主页，就是原生手写不带构建工具。",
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

  const WAVE_MESSAGES = [
    "收到啦，祝你今天写代码不报错 ✨",
    "你好呀，欢迎随便逛逛～",
    "多谢打招呼，有事随时发邮件！",
    "今天也顺利上线不加班 🚀",
  ];

  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("visible"), 2400);
  }

  /* 主题切换 */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("jj_theme", theme);
  }

  function initTheme() {
    const saved = localStorage.getItem("jj_theme");
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
      return;
    }
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    applyTheme(prefersLight ? "light" : "dark");
  }

  /* 深圳实时时间 */
  function startClock() {
    const el = document.getElementById("sz-clock");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => {
      el.textContent = fmt.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }

  /* 轻量打字机轮播 */
  function initTyping() {
    const el = document.getElementById("typing-text");
    if (!el) return;
    if (reducedMotion) {
      el.textContent = TYPING_PHRASES[0];
      return;
    }
    let idx = 0;
    let charIdx = TYPING_PHRASES[0].length;
    let deleting = false;
    el.textContent = TYPING_PHRASES[0];

    const step = () => {
      const phrase = TYPING_PHRASES[idx];
      if (!deleting) {
        charIdx++;
        el.textContent = phrase.slice(0, charIdx);
        if (charIdx >= phrase.length) {
          deleting = true;
          setTimeout(step, 2000);
          return;
        }
        setTimeout(step, 85);
      } else {
        charIdx--;
        el.textContent = phrase.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          idx = (idx + 1) % TYPING_PHRASES.length;
          setTimeout(step, 320);
          return;
        }
        setTimeout(step, 42);
      }
    };
    setTimeout(() => {
      deleting = true;
      step();
    }, 2200);
  }

  /* 数字平滑滚动 */
  function animateCount(el, target) {
    if (reducedMotion || !Number.isFinite(target)) {
      el.textContent = String(target);
      return;
    }
    const startVal = target > 1900 ? target - 12 : 0;
    const duration = 700;
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(startVal + (target - startVal) * eased));
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function initCounters() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const val = Number(el.getAttribute("data-count"));
      animateCount(el, val);
    });
  }

  /* 右侧卡片 Tab 切换 */
  function initTabs() {
    const btns = document.querySelectorAll(".tab-btn");
    const panels = document.querySelectorAll(".tab-panel");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle("active", p.getAttribute("data-panel") === target);
        });
      });
    });
  }

  /* 卡片鼠标扫光 + 轻量 3D 倾斜 */
  function initPointerEffects() {
    if (reducedMotion) return;
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll(".sheen-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
      });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 4.5).toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* 技术栈分类筛选 + 标签点击说明 */
  function initStackInteraction() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".stack-card");
    const chipBtns = document.querySelectorAll(".chip-btn");
    const noteBox = document.getElementById("skill-note");
    const noteTag = document.getElementById("skill-note-tag");
    const noteText = document.getElementById("skill-note-text");

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        cards.forEach((card) => {
          const match = cat === "all" || card.getAttribute("data-cat") === cat;
          card.classList.toggle("dimmed", !match);
          card.classList.toggle("highlighted", cat !== "all" && match);
        });
      });
    });

    chipBtns.forEach((chip) => {
      chip.addEventListener("click", () => {
        const name = chip.textContent.trim();
        const wasSelected = chip.classList.contains("selected");
        chipBtns.forEach((c) => c.classList.remove("selected"));
        if (wasSelected) {
          if (noteBox) noteBox.classList.remove("active");
          if (noteTag) noteTag.textContent = "提示";
          if (noteText) noteText.textContent = "点击上面任意一个技术标签，可以看到平时主要拿它做什么。";
          return;
        }
        chip.classList.add("selected");
        if (noteBox) noteBox.classList.add("active");
        if (noteTag) noteTag.textContent = name;
        if (noteText) noteText.textContent = SKILL_NOTES[name] || "日常开发常用工具。";
      });
    });
  }

  /* 打个招呼微特效 */
  function burstSparks(x, y) {
    if (reducedMotion) return;
    const colors = ["#38bdf8", "#818cf8", "#34d399", "#a78bfa", "#7dd3fc"];
    for (let i = 0; i < 12; i++) {
      const dot = document.createElement("span");
      dot.className = "spark";
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.35;
      const dist = 28 + Math.random() * 38;
      dot.style.left = `${x - 3}px`;
      dot.style.top = `${y - 3}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 700);
    }
  }

  function initWaveButton() {
    const btn = document.getElementById("wave-btn");
    const countEl = document.getElementById("wave-count");
    if (!btn || !countEl) return;
    let count = Number(localStorage.getItem("jj_wave_count") || "0");
    if (count > 0) countEl.textContent = String(count);

    btn.addEventListener("click", (e) => {
      count += 1;
      localStorage.setItem("jj_wave_count", String(count));
      countEl.textContent = String(count);
      const rect = btn.getBoundingClientRect();
      const cx = e.clientX || rect.left + rect.width / 2;
      const cy = e.clientY || rect.top + rect.height / 2;
      burstSparks(cx, cy);
      showToast(WAVE_MESSAGES[(count - 1) % WAVE_MESSAGES.length]);
    });
  }

  /* 一键复制邮箱 */
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(`已复制邮箱：${EMAIL}`);
    } catch {
      const area = document.createElement("textarea");
      area.value = EMAIL;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        showToast(`已复制邮箱：${EMAIL}`);
      } catch {
        showToast(`请手动复制：${EMAIL}`);
      }
      document.body.removeChild(area);
    }
  }

  /* 滚动淡入 */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    items.forEach((el) => obs.observe(el));
  }

  /* 轻量背景漂浮微粒（仅在鼠标附近连线，克制不花哨） */
  function initCanvas() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };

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
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener("pointerleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cs = getComputedStyle(document.documentElement);
      const pRgb = cs.getPropertyValue("--particle").trim() || "148, 163, 184";
      const lRgb = cs.getPropertyValue("--particle-line").trim() || "56, 189, 248";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${pRgb}, 0.26)`;
        ctx.fill();

        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 145) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${lRgb}, ${((1 - md / 145) * 0.24).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (d < 115) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${pRgb}, ${((1 - d / 115) * 0.09).toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  /* 同步公开仓库数（带 30 分钟本地缓存） */
  async function hydrateGitHub() {
    const repoEl = document.getElementById("metric-repos");
    const repoInline = document.getElementById("card-repo-count");
    if (!repoEl) return;

    const apply = (data) => {
      if (typeof data.public_repos === "number" && data.public_repos > 0) {
        repoEl.textContent = String(data.public_repos);
        if (repoInline) repoInline.textContent = `公开 ${data.public_repos} 个，其余在私有仓库`;
      }
    };

    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) {
          apply(parsed.data);
          return;
        }
      }
    } catch {
      // ignore
    }

    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const data = await res.json();
      apply(data);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch {
        // ignore
      }
    } catch {
      // 静默使用静态兜底数值
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    startClock();
    initTyping();
    initCounters();
    initTabs();
    initPointerEffects();
    initStackInteraction();
    initWaveButton();
    initReveal();
    initCanvas();
    hydrateGitHub();

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next);
      });
    }

    document.querySelectorAll("[data-copy-email]").forEach((btn) => {
      btn.addEventListener("click", copyEmail);
    });

    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "t" || e.key === "T") {
        const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next);
      }
    });
  });
})();
