(() => {
  const EMAIL = "johnson@eoait.com";
  const GITHUB_USER = "johnson-0908";
  const CACHE_KEY = "jj_gh_cache_v1";
  const CACHE_TTL_MS = 30 * 60 * 1000;

  const I18N = {
    zh: {
      pageTitle: "Johnson Jiang — 全栈与 AI 工程开发者",
      navWork: "代表项目",
      navStack: "技术栈",
      navPrinciples: "工程习惯",
      navContact: "联系我",
      location: "深圳 · 中国",
      heroRole: "全栈与 AI 工程开发者",
      heroDesc:
        "构建可靠的全栈 Web 系统、跨平台桌面应用与务实的 AI 工具。关注清晰的系统边界、状态一致性、可复现交付与良好的产品体验。",
      ctaWork: "查看代表项目",
      ctaGithub: "GitHub 主页",
      ctaCopyEmail: "复制邮箱",
      cardBadge: "在线",
      specBackend: "后端",
      specFrontend: "前端",
      specDesktop: "桌面端",
      specDataOps: "数据/运维",
      specFocus: "关注方向",
      specFocusVal: "一致性 · 工程质量 · AI 体验",
      specStatus: "当前状态",
      specStatusVal: "欢迎有趣的技术与产品交流",
      m1Label: "近一年贡献",
      m1Sub: "GitHub 提交与活跃记录",
      m2Label: "版本发布",
      m2Sub: "公开软件与 OTA 更新包",
      m3Label: "公开仓库",
      m3Sub: "开源项目、指南与发布通道",
      m4Label: "活跃始于",
      m4Sub: "持续交付全栈与 AI 工具",
      workEyebrow: "Selected Work",
      workTitle: "代表项目",
      workAll: "全部仓库",
      rwKicker: "企业级全栈 · 精选",
      rwBadge: "Docker 一键复现",
      rwDesc:
        "面向企业财务场景的退款处理工作台，基于 Go + Vue 3 / TypeScript 构建，围绕幂等控制、退款状态一致性、租户/角色隔离与可重复验证的数据恢复进行工程化设计。",
      rwH1: "Go + MySQL 8.4 + Redis + Kafka 五服务编排与健康检查",
      rwH2: "基础镜像固定 digest、依赖锁定，跨 Windows / macOS / Linux 一键启动",
      rwH3: "内置设计文档、权限隔离工作区与可验证自动化测试脚本",
      archLabel: "系统架构概览",
      archTag: "Compose v2+",
      archClientSub: "Ant Design Vue 控制台",
      archApiSub: "幂等 · 状态机 · RBAC",
      archDbSub: "事务存储",
      archCacheSub: "缓存 / 锁",
      archMqSub: "异步事件",
      opsKicker: "运维工具",
      opsBadge: "3 个版本",
      opsDesc:
        "轻量、安全优先的自定义运维小面板，配合 1Panel 使用（1Panel 管基础设施，ops-panel 承接自定义业务能力）。内置 TOTP 双因素认证与首次启动强制改密。",
      guideKicker: "工程手册",
      guideBadge: "持续沉淀",
      guideDesc:
        "面向零基础或转型独立开发者的 Vibe Coding / AI Coding 全栈工程指南。不是语法手册，而是聚焦技术判断力、工程边界、AI 协作工作流与代码验收清单。",
      pclKicker: "桌面客户端",
      pclBadge: "源码公开",
      pclDesc:
        "基于 PCL 公开源码独立修改的第三方 Minecraft 启动器。保留完整上游署名与独立配置隔离，集成 Modrinth 资源与 GitHub Actions 构建发布流程。",
      chTitle: "客户端 OTA 与发布通道",
      chMeta: "4 个仓库 · 41 个 Release",
      chScan: "熊猫记件助手 OTA 自动更新源",
      chMatrix: "跨平台客户端清单（Win / macOS）",
      chFace: "FaceCheck 客户端更新资产分发",
      chDraw: "天豆AI 安装包与差分更新仓库",
      relUnit: "版",
      stackEyebrow: "Capabilities",
      stackTitle: "技术栈与工程能力",
      stackMeta: "以生产可维护性为先",
      s1Title: "后端与数据",
      s1Sub: "幂等、状态一致性与权限隔离",
      s2Title: "前端与界面",
      s2Sub: "现代 Web 应用与运营控制台",
      s3Title: "桌面与客户端",
      s3Sub: "跨平台应用与自动更新链路",
      s4Title: "AI 与工程交付",
      s4Sub: "AI 协作流与可复现容器部署",
      pEyebrow: "Principles",
      pTitle: "工程习惯",
      p1Title: "边界先于代码",
      p1Desc: "在动手写实现或交给 AI 生成之前，先明确状态机、失败模式、权限边界与验收清单。",
      p2Title: "可复现的交付",
      p2Desc: "锁定版本与镜像摘要、脚本化一键启动、自动化 GitHub Releases 与 OTA 更新清单。",
      p3Title: "务实的 AI 协作",
      p3Desc: "用大模型显著提升全栈迭代速度，同时把架构取舍、安全默认值和代码审查握在人手里。",
      contactEyebrow: "Contact",
      contactTitle: "聊聊有趣的技术或产品问题",
      contactDesc: "无论是全栈架构、桌面工具、AI 工作流还是独立产品合作，都欢迎通过邮件或 GitHub 联系我。",
      contactMail: "发送邮件",
      contactCopy: "复制邮箱地址",
      footerCoords: "22.5431° N, 114.0579° E · 深圳",
      footerHintPrefix: "快捷键：",
      footerHintTheme: "切换主题",
      footerHintLang: "中/EN",
      toastCopied: "已复制邮箱：johnson@eoait.com",
      toastCopyFail: "请手动复制：johnson@eoait.com",
    },
    en: {
      pageTitle: "Johnson Jiang — Full-Stack & AI Engineer",
      navWork: "Work",
      navStack: "Stack",
      navPrinciples: "Principles",
      navContact: "Contact",
      location: "Shenzhen, CN",
      heroRole: "Full-Stack & AI Engineer",
      heroDesc:
        "Building reliable full-stack web systems, cross-platform desktop apps, and pragmatic AI-powered tools. Focused on clear boundaries, state consistency, and reproducible delivery.",
      ctaWork: "View Selected Work",
      ctaGithub: "GitHub Profile",
      ctaCopyEmail: "Copy Email",
      cardBadge: "active",
      specBackend: "backend",
      specFrontend: "frontend",
      specDesktop: "desktop",
      specDataOps: "data/ops",
      specFocus: "focus",
      specFocusVal: "consistency · craft · ai-ux",
      specStatus: "status",
      specStatusVal: "open to interesting problems",
      m1Label: "Contributions (1Y)",
      m1Sub: "Commits & activity over past year",
      m2Label: "Shipped Releases",
      m2Sub: "Public apps & OTA channels",
      m3Label: "Public Repos",
      m3Sub: "Projects, guide & update feeds",
      m4Label: "Active Since",
      m4Sub: "Shipping full-stack & AI tools",
      workEyebrow: "Selected Work",
      workTitle: "Featured Repositories",
      workAll: "All repositories",
      rwKicker: "Full-Stack · Featured",
      rwBadge: "Reproducible Docker",
      rwDesc:
        "Enterprise financial refund workbench built with Go and Vue 3 / TypeScript. Engineered around idempotency, strict refund state consistency, tenant/role isolation, and repeatable recovery.",
      rwH1: "Five-service orchestration with Go, MySQL 8.4, Redis, and Kafka",
      rwH2: "Digest-pinned images and single-command startup on Win / macOS / Linux",
      rwH3: "Complete DESIGN.md, isolated tenant workspaces, and verifiable test scripts",
      archLabel: "Architecture Snapshot",
      archTag: "Compose v2+",
      archClientSub: "Ant Design Vue Console",
      archApiSub: "Idempotency · FSM · RBAC",
      archDbSub: "ACID Store",
      archCacheSub: "Cache / Lock",
      archMqSub: "Async Events",
      opsKicker: "Operations Tooling",
      opsBadge: "3 Releases",
      opsDesc:
        "Lightweight, security-first custom operations panel designed to pair with 1Panel. Features built-in TOTP 2FA onboarding and enforced first-login password rotation.",
      guideKicker: "Engineering Guide",
      guideBadge: "Handbook",
      guideDesc:
        "Full-stack engineering fundamentals for AI-assisted and indie development. Not a syntax tutorial — focused on technical judgment, architecture boundaries, and review checklists.",
      pclKicker: "Desktop Client",
      pclBadge: "Source-Available",
      pclDesc:
        "Third-party derivative of the PCL2 Minecraft launcher built from public source with clean upstream provenance, isolated config scope, Modrinth integration, and CI release builds.",
      chTitle: "Release & OTA Distribution Channels",
      chMeta: "4 repos · 41 releases",
      chScan: "OTA manifest & Windows installer releases",
      chMatrix: "Cross-platform manifests (Win / macOS)",
      chFace: "FaceCheck client update assets feed",
      chDraw: "Desktop AI installers & delta packages",
      relUnit: "rel",
      stackEyebrow: "Capabilities",
      stackTitle: "Technical Stack",
      stackMeta: "Built for maintainability",
      s1Title: "Backend & Data",
      s1Sub: "Idempotency, consistency & isolation",
      s2Title: "Frontend & Web",
      s2Sub: "Modern web apps & ops consoles",
      s3Title: "Desktop & Client",
      s3Sub: "Cross-platform apps & OTA pipelines",
      s4Title: "AI & Delivery",
      s4Sub: "AI workflows & reproducible deploys",
      pEyebrow: "Principles",
      pTitle: "How I Work",
      p1Title: "Boundaries before code",
      p1Desc: "Define state transitions, failure modes, and acceptance checklists before writing code or delegating to AI.",
      p2Title: "Deterministic delivery",
      p2Desc: "Pinned versions and image digests, scripted startup, automated GitHub Releases, and reliable OTA manifests.",
      p3Title: "Pragmatic AI tooling",
      p3Desc: "Use LLMs to accelerate end-to-end iteration while keeping architecture, security defaults, and review human-owned.",
      contactEyebrow: "Contact",
      contactTitle: "Let's talk engineering & products",
      contactDesc: "Open to conversations around full-stack systems, desktop tooling, AI workflows, and indie collaborations.",
      contactMail: "Send Email",
      contactCopy: "Copy Address",
      footerCoords: "22.5431° N, 114.0579° E · Shenzhen, CN",
      footerHintPrefix: "Shortcuts:",
      footerHintTheme: "theme",
      footerHintLang: "lang",
      toastCopied: "Copied: johnson@eoait.com",
      toastCopyFail: "Copy manually: johnson@eoait.com",
    },
  };

  let currentLang = "zh";
  let toastTimer = null;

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

  function applyLang(lang) {
    currentLang = lang === "en" ? "en" : "zh";
    localStorage.setItem("jj_lang", currentLang);
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    const dict = I18N[currentLang];
    document.title = dict.pageTitle;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });
    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.textContent = currentLang === "zh" ? "EN" : "中文";
      langBtn.setAttribute(
        "aria-label",
        currentLang === "zh" ? "Switch language to English" : "切换语言为中文"
      );
    }
  }

  function initLang() {
    const saved = localStorage.getItem("jj_lang");
    if (saved === "zh" || saved === "en") {
      applyLang(saved);
      return;
    }
    const browserLang = (navigator.language || "zh").toLowerCase();
    applyLang(browserLang.startsWith("zh") ? "zh" : "en");
  }

  function startClock() {
    const clockEl = document.getElementById("sz-clock");
    if (!clockEl) return;
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => {
      clockEl.textContent = `${fmt.format(new Date())} UTC+8`;
    };
    tick();
    setInterval(tick, 1000);
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
  }

  async function copyEmail() {
    const dict = I18N[currentLang];
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(dict.toastCopied);
    } catch {
      const input = document.createElement("textarea");
      input.value = EMAIL;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        showToast(dict.toastCopied);
      } catch {
        showToast(dict.toastCopyFail);
      }
      document.body.removeChild(input);
    }
  }

  function initSheen() {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".sheen-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    items.forEach((el) => obs.observe(el));
  }

  async function hydrateGitHub() {
    const repoEl = document.getElementById("metric-repos");
    const sinceEl = document.getElementById("metric-since");
    if (!repoEl) return;

    const applyData = (data) => {
      if (typeof data.public_repos === "number" && data.public_repos > 0) {
        repoEl.textContent = String(data.public_repos);
      }
      if (typeof data.created_at === "string" && sinceEl) {
        sinceEl.textContent = data.created_at.slice(0, 4);
      }
    };

    try {
      const cachedRaw = localStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.ts < CACHE_TTL_MS && cached.data) {
          applyData(cached.data);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const data = await res.json();
      applyData(data);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch {
        // ignore quota errors
      }
    } catch {
      // keep baked-in fallback values silently
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initLang();
    startClock();
    initSheen();
    initReveal();
    hydrateGitHub();

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next);
      });
    }

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLang(currentLang === "zh" ? "en" : "zh");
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
      } else if (e.key === "l" || e.key === "L") {
        applyLang(currentLang === "zh" ? "en" : "zh");
      }
    });
  });
})();
