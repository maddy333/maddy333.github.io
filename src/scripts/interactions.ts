// Page-level interactions. Everything degrades to plain, usable HTML without JS
// and is reduced or disabled under prefers-reduced-motion.

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T & Element>(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];

export function initInteractions(reduced: boolean) {
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );
  $$(".reveal").forEach((el) => io.observe(el));

  // ---------- Nav state, progress, back-to-top, timeline (one rAF-throttled scroll handler) ----------
  const nav = $("#nav");
  const progress = $("#progress");
  const toTop = $("#to-top");
  const timeline = $("#timeline");
  const fill = $("#timeline-fill");
  const items = $$(".timeline-item");
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav?.setAttribute("data-state", y > 24 ? "scrolled" : "top");
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop?.setAttribute("data-show", String(y > innerHeight * 1.2));
    if (timeline && fill) {
      const r = timeline.getBoundingClientRect();
      const mark = innerHeight * 0.6;
      const len = Math.max(0, Math.min(r.height - 16, mark - r.top));
      fill.style.height = `${len}px`;
      for (const it of items) it.classList.toggle("passed", it.getBoundingClientRect().top + 28 < mark);
    }
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop?.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    $<HTMLAnchorElement>("#nav a")?.focus({ preventScroll: true });
  });

  // ---------- Active section in nav ----------
  const links = $$<HTMLAnchorElement>("[data-navlink]");
  const byId = new Map(links.map((a) => [a.getAttribute("href")!.slice(1), a]));
  const secIO = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute("data-active"));
        const a = byId.get(e.target.id);
        if (a) { a.setAttribute("data-active", "true"); a.setAttribute("aria-current", "true"); }
        links.filter((l) => l !== a).forEach((l) => l.removeAttribute("aria-current"));
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) secIO.observe(s); });

  // ---------- Mobile menu ----------
  const btn = $<HTMLButtonElement>("#menu-btn");
  const menu = $("#mobile-menu");
  const setMenu = (open: boolean) => {
    btn?.setAttribute("aria-expanded", String(open));
    btn?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu?.setAttribute("data-open", String(open));
  };
  btn?.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  menu?.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && btn?.getAttribute("aria-expanded") === "true") { setMenu(false); btn.focus(); } });

  // ---------- Spotlight (cheap: CSS vars only) ----------
  if (finePointer) {
    document.addEventListener("pointermove", (e) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>(".spotlight");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  // ---------- Gallery tabs (AegisOps screenshots) ----------
  const tabs = $$<HTMLButtonElement>("[data-tab]");
  const shots = $$<HTMLElement>("[data-shot]");
  const select = (i: number, focus = false) => {
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    shots.forEach((s, k) => {
      s.classList.toggle("opacity-100", k === i);
      s.classList.toggle("opacity-0", k !== i);
      s.setAttribute("aria-hidden", String(k !== i));
    });
    if (focus) tabs[i]?.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { select(i); stopAuto(); });
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); select((i + d + tabs.length) % tabs.length, true); stopAuto(); }
    });
  });
  // Auto-advance while visible, until the user takes over
  let autoTimer = 0, cur = 0;
  const stopAuto = () => { clearInterval(autoTimer); autoTimer = -1; };
  if (!reduced && shots.length) {
    const g = $("[data-gallery]");
    new IntersectionObserver(([e]) => {
      if (autoTimer === -1) return;
      clearInterval(autoTimer);
      if (e.isIntersecting) autoTimer = window.setInterval(() => { cur = (cur + 1) % shots.length; select(cur); }, 4200);
    }, { threshold: 0.5 }).observe(g!);
    g?.addEventListener("pointerenter", stopAuto);
  }

  // ---------- Architecture flow ----------
  const steps = $$(".arch-step");
  const log = $("#arch-log");
  const msgs = [
    'user: "Checkout is returning 503s. What happened?"',
    "agent: plan → gather telemetry, then check runbooks",
    "tools: metrics · logs · deploys via MCP (read-only)",
    "rag: 3 runbook chunks retrieved, re-ranked, full runbook loaded",
    "llm: root cause = bad deploy v2.14.0; propose rollback",
    "response: grounded answer with citations, awaiting human approval ✓",
  ];
  let archTimer = 0;
  const runArch = () => {
    clearTimeout(archTimer);
    steps.forEach((s) => s.classList.remove("on", "done"));
    let i = 0;
    const tick = () => {
      steps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("done", k < i); });
      if (log) log.textContent = msgs[i];
      i++;
      if (i < steps.length) archTimer = window.setTimeout(tick, 1100);
      else archTimer = window.setTimeout(() => { steps.forEach((s) => { s.classList.remove("on"); s.classList.add("done"); }); }, 1400);
    };
    tick();
  };
  $("#arch-replay")?.addEventListener("click", runArch);
  if (steps.length) {
    if (reduced) steps.forEach((s) => s.classList.add("done"));
    else {
      const aio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { runArch(); aio.disconnect(); } }, { threshold: 0.5 });
      aio.observe($("#arch")!);
    }
  }

  if (reduced || !finePointer) return;

  // ---------- Custom cursor ----------
  const ring = $(".cursor-ring"), dot = $(".cursor-dot");
  if (ring && dot) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    document.documentElement.classList.add("has-cursor");
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate3d(${mx}px,${my}px,0)`; }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      ring.classList.toggle("hover", !!(e.target as HTMLElement).closest("a,button,[data-tilt],summary,input"));
    });
    document.addEventListener("pointerleave", () => document.documentElement.classList.remove("has-cursor"));
    document.addEventListener("pointerenter", () => document.documentElement.classList.add("has-cursor"));
    const follow = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(follow);
    };
    follow();
  }

  // ---------- Magnetic buttons ----------
  $$(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.22;
      const y = (e.clientY - r.top - r.height / 2) * 0.3;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  // ---------- Tilt ----------
  $$("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateZ(0)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}
