// Hero background: drifting agent nodes, proximity links, and packets travelling between them.
// Pauses when off-screen or the tab is hidden; draws a single static frame for reduced motion.

type Node = { x: number; y: number; vx: number; vy: number; r: number; hub: boolean };
type Packet = { a: number; b: number; t: number; speed: number };

export function initNetwork(canvas: HTMLCanvasElement, reduced: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1;
  let nodes: Node[] = [];
  const packets: Packet[] = [];
  const mouse = { x: -9999, y: -9999 };
  let linkDist = 140;
  let running = false;
  let raf = 0;
  let visible = true;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, Math.max(36, (w * h) / 14000)));
    linkDist = w < 640 ? 105 : 140;
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.3 + 0.6,
      hub: Math.random() < 0.08,
    }));
    packets.length = 0;
    if (!running) draw();
  }

  function spawnPacket() {
    const a = (Math.random() * nodes.length) | 0;
    let best = -1, bestD = Infinity;
    for (let j = 0; j < nodes.length; j++) {
      if (j === a) continue;
      const d = Math.hypot(nodes[a].x - nodes[j].x, nodes[a].y - nodes[j].y);
      if (d < linkDist && d < bestD && Math.random() > 0.3) { best = j; bestD = d; }
    }
    if (best >= 0) packets.push({ a, b: best, t: 0, speed: 0.008 + Math.random() * 0.01 });
  }

  function draw() {
    ctx!.clearRect(0, 0, w, h);
    const ld2 = linkDist * linkDist;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x, dy = n.y - m.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < ld2) {
          const a = (1 - d2 / ld2) * 0.16;
          ctx!.strokeStyle = `rgba(125,211,252,${a})`;
          ctx!.lineWidth = 0.6;
          ctx!.beginPath();
          ctx!.moveTo(n.x, n.y);
          ctx!.lineTo(m.x, m.y);
          ctx!.stroke();
        }
      }
      // Cursor links
      const mdx = n.x - mouse.x, mdy = n.y - mouse.y;
      const md2 = mdx * mdx + mdy * mdy;
      if (md2 < 180 * 180) {
        const a = (1 - md2 / (180 * 180)) * 0.35;
        ctx!.strokeStyle = `rgba(134,239,172,${a})`;
        ctx!.beginPath();
        ctx!.moveTo(n.x, n.y);
        ctx!.lineTo(mouse.x, mouse.y);
        ctx!.stroke();
      }
    }

    for (const n of nodes) {
      if (n.hub) {
        const g = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, 14);
        g.addColorStop(0, "rgba(125,211,252,0.35)");
        g.addColorStop(1, "rgba(125,211,252,0)");
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, 14, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.fillStyle = n.hub ? "rgba(214,240,255,0.95)" : "rgba(160,200,225,0.55)";
      ctx!.beginPath();
      ctx!.arc(n.x, n.y, n.hub ? n.r + 0.9 : n.r, 0, Math.PI * 2);
      ctx!.fill();
    }

    for (const p of packets) {
      const a = nodes[p.a], b = nodes[p.b];
      const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
      ctx!.fillStyle = "rgba(134,239,172,0.9)";
      ctx!.shadowColor = "rgba(134,239,172,0.9)";
      ctx!.shadowBlur = 8;
      ctx!.beginPath();
      ctx!.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.shadowBlur = 0;
    }
  }

  function step() {
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
    }
    for (let i = packets.length - 1; i >= 0; i--) {
      packets[i].t += packets[i].speed;
      if (packets[i].t >= 1) packets.splice(i, 1);
    }
    if (packets.length < 7 && Math.random() < 0.05) spawnPacket();
  }

  function loop() {
    step();
    draw();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduced || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  canvas.parentElement?.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.parentElement?.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });

  resize();
  start();
}
