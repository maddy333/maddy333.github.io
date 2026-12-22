// Hero avatar: a procedurally generated 3D point-cloud head and shoulders.
// Abstract and non-photographic by design. It slowly turns, follows the pointer,
// and a scan line sweeps over it. No images, no 3D library.

const BASE_YAW = -0.95;
const SWING = 0.38;

type P = { x: number; y: number; z: number; s: number; part: 0 | 1 | 2; nx: number; nz: number };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Side profile of the head, top to neck. Facing +z.
// [y, front (face plane), back (skull), half-width, nose/lip/chin protrusion on the centre line]
const PROFILE: [number, number, number, number, number][] = [
  [1.0, 0.0, 0.0, 0.0, 0],
  [0.95, 0.3, -0.38, 0.3, 0],
  [0.86, 0.48, -0.6, 0.48, 0],
  [0.72, 0.6, -0.76, 0.6, 0],
  [0.52, 0.68, -0.86, 0.68, 0],
  [0.32, 0.72, -0.88, 0.71, 0],
  [0.2, 0.74, -0.86, 0.72, 0.02],  // brow
  [0.1, 0.66, -0.84, 0.71, 0.06],  // eye line (sockets recede)
  [0.0, 0.68, -0.8, 0.7, 0.13],    // nose bridge
  [-0.12, 0.68, -0.76, 0.68, 0.19],
  [-0.22, 0.66, -0.7, 0.66, 0.25], // nose tip
  [-0.3, 0.64, -0.64, 0.63, 0.1],  // under nose
  [-0.4, 0.62, -0.56, 0.58, 0.08], // upper lip
  [-0.47, 0.6, -0.5, 0.55, 0.02],  // mouth
  [-0.54, 0.58, -0.45, 0.52, 0.07],// lower lip
  [-0.64, 0.55, -0.4, 0.47, 0.02],
  [-0.74, 0.52, -0.36, 0.4, 0.1],  // chin
  [-0.83, 0.42, -0.33, 0.33, 0.04],
  [-0.9, 0.26, -0.32, 0.3, 0],     // under jaw
  [-1.0, 0.24, -0.33, 0.28, 0],    // neck
  [-1.32, 0.27, -0.36, 0.31, 0],
];

function sampleProfile(y: number) {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const a = PROFILE[i], b = PROFILE[i + 1];
    if (y <= a[0] && y >= b[0]) {
      const t = (a[0] - y) / (a[0] - b[0]);
      const k = t * t * (3 - 2 * t);
      return a.map((v, j) => v + (b[j] - v) * (j === 0 ? t : k)) as [number, number, number, number, number];
    }
  }
  return PROFILE[PROFILE.length - 1];
}

function buildCloud(n: number): P[] {
  const pts: P[] = [];
  const top = 1, bottom = -1.32;
  const rows = Math.round(n / 24);
  for (let r = 0; r <= rows; r++) {
    const y = top - ((r + Math.random() * 0.6) / rows) * (top - bottom);
    const [, f, b, w, nose] = sampleProfile(y);
    const isNeck = y < -0.9;
    const per = Math.max(6, Math.round((w + (f - b) / 2) * 30));
    const off = Math.random() * Math.PI * 2;
    for (let k = 0; k < per; k++) {
      const th = off + (k / per) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
      const u = Math.sin(th), c = Math.cos(th);
      let x = w * u, z: number;
      if (c >= 0) {
        // Flatter face: superellipse front, plus centre-line features.
        const p = 2.6;
        z = f * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), p)), 1 / p);
        z += nose * Math.exp(-(u * u) / 0.012);
        // Eye sockets
        z -= 0.07 * Math.exp(-((Math.abs(u) - 0.42) ** 2) / 0.012) * Math.exp(-((y - 0.1) ** 2) / 0.006);
      } else {
        z = -Math.abs(b) * Math.abs(c);
      }
      const nl = Math.hypot(x / (w * w + 1e-3), z / (Math.max(0.2, c >= 0 ? f : Math.abs(b)) ** 2)) || 1;
      const jy = (Math.random() - 0.5) * ((top - bottom) / rows) * 0.9;
      pts.push({ x, y: y + jy + 0.12, z, s: Math.random(), part: isNeck ? 1 : 0, nx: x / (w * w + 1e-3) / nl, nz: z / (Math.max(0.2, c >= 0 ? f : Math.abs(b)) ** 2) / nl });
    }
  }
  // Extra density down the centre of the face so the profile (brow, nose, lips, chin) reads at an angle.
  for (let i = 0; i < n * 0.28; i++) {
    const y = 0.35 - Math.random() * 1.22;
    const [, f, , w, nose] = sampleProfile(y);
    const u = Math.max(-0.95, Math.min(0.95, (Math.random() + Math.random() + Math.random() - 1.5) * 0.45));
    const p = 2.6;
    let z = f * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), p)), 1 / p) + nose * Math.exp(-(u * u) / 0.012);
    z -= 0.07 * Math.exp(-((Math.abs(u) - 0.42) ** 2) / 0.012) * Math.exp(-((y - 0.1) ** 2) / 0.006);
    const nx = u * 1.2, nz = 1, nl = Math.hypot(nx, nz);
    pts.push({ x: w * u, y: y + 0.12, z, s: Math.random(), part: 0, nx: nx / nl, nz: nz / nl });
  }
  // Shoulders and upper chest: trapezius slope into rounded deltoids, fading downwards.
  const m = Math.round(n * 0.7);
  for (let i = 0; i < m; i++) {
    const sx = (Math.random() * 2 - 1);
    const ax = Math.abs(sx);
    const yTop = -1.08 - 0.42 * smooth(0.16, 0.85, ax) - 0.25 * smooth(0.85, 1, ax);
    const onTop = Math.random() < 0.45;
    const a = Math.random() * Math.PI;
    const depth = 0.36 * (1 - 0.25 * ax);
    let y: number, z: number;
    if (onTop) { y = yTop; z = Math.cos(a) * depth - 0.04; }
    else { y = yTop - Math.random() ** 1.4 * 0.75; z = depth * 0.95 - 0.04; }
    const nn = Math.hypot(sx, z) || 1;
    pts.push({ x: sx * 1.5, y: y + 0.12, z, s: Math.random(), part: 2, nx: onTop ? sx / nn : 0, nz: onTop ? z / nn : 1 });
  }
  return pts;
}

export function initAvatar(canvas: HTMLCanvasElement, reduced: boolean, fixedYaw?: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let w = 0, h = 0, dpr = 1;
  let cloud: P[] = [];
  let edges: [number, number][] = [];
  let raf = 0, running = false, visible = true;
  const target = { yaw: 0, pitch: 0 };
  const cur = { yaw: fixedYaw ?? BASE_YAW, pitch: 0.05 };
  const t0 = performance.now();

  function build() {
    const n = w < 360 ? 900 : 1500;
    cloud = buildCloud(n);
    // Sparse wireframe: link a subset of head points to near neighbours
    edges = [];
    const head = cloud.map((p, i) => ({ p, i })).filter((o) => o.p.part === 0 && o.p.s < 0.28);
    for (let a = 0; a < head.length; a++) {
      let links = 0;
      for (let b = a + 1; b < head.length && links < 2; b++) {
        const A = head[a].p, B = head[b].p;
        const d = Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z);
        if (d < 0.2) { edges.push([head[a].i, head[b].i]); links++; }
      }
    }
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const first = w === 0;
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (first) build();
    if (!running) render(performance.now());
  }

  const proj = new Float32Array(4 * 3000);

  function render(now: number) {
    const t = (now - t0) / 1000;
    const autoYaw = fixedYaw ?? (reduced ? BASE_YAW : BASE_YAW + Math.sin(t * 0.35) * SWING);
    if (fixedYaw !== undefined) { cur.yaw = fixedYaw; cur.pitch = 0.05; }
    cur.yaw += (autoYaw + target.yaw - cur.yaw) * 0.05;
    cur.pitch += (0.05 + target.pitch - cur.pitch) * 0.05;

    const cy = Math.cos(cur.yaw), sy = Math.sin(cur.yaw);
    const cp = Math.cos(cur.pitch), sp = Math.sin(cur.pitch);
    const scale = Math.min(w, h) * 0.3;
    const ox = w / 2, oy = h * 0.43;
    const camZ = 4.2;
    const scanY = reduced ? 9 : 1.25 - ((t * 0.45) % 3.2);

    ctx!.clearRect(0, 0, w, h);

    for (let i = 0; i < cloud.length; i++) {
      const p = cloud[i];
      // yaw (around Y), then pitch (around X)
      const x1 = p.x * cy + p.z * sy;
      const z1 = -p.x * sy + p.z * cy;
      const y2 = p.y * cp - z1 * sp;
      const z2 = p.y * sp + z1 * cp;
      const f = camZ / (camZ - z2);
      proj[i * 4] = ox + x1 * scale * f;
      proj[i * 4 + 1] = oy - y2 * scale * f;
      proj[i * 4 + 2] = z2;
      proj[i * 4 + 3] = f;
    }

    // Wireframe
    ctx!.lineWidth = 0.5;
    for (const [a, b] of edges) {
      const za = proj[a * 4 + 2];
      if (za < -0.2) continue;
      const alpha = 0.05 + Math.max(0, za) * 0.12;
      ctx!.strokeStyle = `rgba(125,211,252,${alpha})`;
      ctx!.beginPath();
      ctx!.moveTo(proj[a * 4], proj[a * 4 + 1]);
      ctx!.lineTo(proj[b * 4], proj[b * 4 + 1]);
      ctx!.stroke();
    }

    // Points
    for (let i = 0; i < cloud.length; i++) {
      const p = cloud[i];
      const x = proj[i * 4], y = proj[i * 4 + 1], z = proj[i * 4 + 2], f = proj[i * 4 + 3];
      const depth = (z + 1.2) / 2.4; // 0 back .. 1 front
      // Rim light: normals perpendicular to the view direction glow (fresnel-like).
      const facing = -p.nx * sy + p.nz * cy;
      const rim = 1 - Math.abs(facing);
      const scan = Math.max(0, 1 - Math.abs(p.y - scanY) * 9);
      const fadeBody = p.part === 2 ? 1.25 * Math.max(0, 1 + (p.y + 0.95) * 1.1) : p.part === 1 ? 0.8 : 1;
      let a = (0.08 + depth * 0.32 + rim * rim * 0.75 * (facing > -0.2 || depth > 0.4 ? 1 : 0.5)) * fadeBody;
      a = Math.min(1, a + scan * 0.7);
      const size = (0.6 + depth * 0.7 + rim * 0.5) * f * (p.part === 0 ? 1 : 0.85) + scan * 0.7;
      // Colour: sky at top → mint toward chin; scan line warms to white
      const mix = Math.min(1, Math.max(0, (0.6 - p.y) / 1.6));
      const r = Math.round(125 + (134 - 125) * mix + scan * 100);
      const g = Math.round(211 + (239 - 211) * mix + scan * 30);
      const b = Math.round(252 + (172 - 252) * mix + scan * 3);
      ctx!.fillStyle = `rgba(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)},${a})`;
      ctx!.fillRect(x - size / 2, y - size / 2, size, size);
    }

    // Orbiting data ring
    if (!reduced) {
      for (let k = 0; k < 40; k++) {
        const ang = t * 0.4 + (k / 40) * Math.PI * 2;
        const rx = Math.cos(ang) * 1.25, rz = Math.sin(ang) * 1.25;
        const x1 = rx * cy + rz * sy, z1 = -rx * sy + rz * cy;
        const yy = -0.05 + Math.sin(ang * 2) * 0.03;
        const y2 = yy * cp - z1 * sp, z2 = yy * sp + z1 * cp;
        const f = camZ / (camZ - z2);
        const alpha = 0.1 + ((z2 + 1.3) / 2.6) * 0.5;
        ctx!.fillStyle = k % 8 === 0 ? `rgba(134,239,172,${alpha + 0.3})` : `rgba(125,211,252,${alpha * 0.7})`;
        const s = (k % 8 === 0 ? 2.4 : 1.1) * f;
        ctx!.fillRect(ox + x1 * scale * f - s / 2, oy - y2 * scale * f - s / 2, s, s);
      }
    }
  }

  function loop(now: number) {
    render(now);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduced || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    target.yaw = ((e.clientX / window.innerWidth) - 0.5) * 0.9;
    target.pitch = ((e.clientY / window.innerHeight) - 0.5) * 0.35;
  }, { passive: true });

  resize();
  start();
}
