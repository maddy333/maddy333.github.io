// Renders public/og.png (1200x630) for link previews. Run after changing the headline.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const font = (f) => `data:font/woff2;base64,${readFileSync(new URL(`../public/fonts/${f}`, import.meta.url)).toString("base64")}`;
const nodes = Array.from({ length: 46 }, (_, i) => ({ x: (i * 197) % 1200, y: (i * 131) % 630 }));
const lines = [];
for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
  const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
  if (d < 170) lines.push(`<line x1="${nodes[i].x}" y1="${nodes[i].y}" x2="${nodes[j].x}" y2="${nodes[j].y}" stroke="rgba(125,211,252,${(0.16 * (1 - d / 170)).toFixed(3)})"/>`);
}
const html = `<!doctype html><html><head><style>
@font-face{font-family:I;src:url(${font("inter.woff2")});font-weight:100 900}
@font-face{font-family:J;src:url(${font("jetbrains-mono.woff2")});font-weight:100 800}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#08090c;color:#e6eaf0;font-family:I;position:relative;overflow:hidden}
.glow{position:absolute;left:50%;top:-260px;width:1100px;height:700px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(125,211,252,.16),transparent)}
.g{background:linear-gradient(100deg,#e6f6ff 0%,#7dd3fc 40%,#86efac 100%);-webkit-background-clip:text;color:transparent}
.wrap{position:absolute;inset:0;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.pill{font-family:J;font-size:18px;letter-spacing:.14em;text-transform:uppercase;color:#7dd3fc}
h1{font-size:84px;line-height:1;letter-spacing:-.045em;font-weight:600}
.meta{display:flex;justify-content:space-between;align-items:end;font-size:24px;color:#9aa4b2}
.name{color:#e6eaf0;font-weight:600;font-size:30px;letter-spacing:-.02em}
.mono{font-family:J;font-size:18px;color:#7b8594}
</style></head><body>
<div class="glow"></div>
<svg width="1200" height="630" style="position:absolute;inset:0">${lines.join("")}${nodes.map((n) => `<circle cx="${n.x}" cy="${n.y}" r="2" fill="rgba(160,200,225,.6)"/>`).join("")}</svg>
<div class="wrap">
  <div class="pill">Senior Machine Learning Engineer · Agentic AI</div>
  <h1>Engineering <span class="g">Intelligence.</span><br/>Building <span class="g">Autonomous Systems.</span></h1>
  <div class="meta"><div><div class="name">Madhav Mohan</div><div>Quantiphi · Bengaluru, India</div></div><div class="mono">maddy333.github.io</div></div>
</div></body></html>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html, { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: new URL("../public/og.png", import.meta.url).pathname });
await b.close();
console.log("og.png written");
