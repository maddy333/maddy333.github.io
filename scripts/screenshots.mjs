// Visual QA: serves dist/ via `astro preview`, captures each viewport, and reports
// console errors, failed requests, horizontal overflow and broken images.
// Usage: node scripts/screenshots.mjs [--full] [--only=375]
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";

const PORT = 4329;
const BASE = `http://localhost:${PORT}`;
const args = process.argv.slice(2);
const full = args.includes("--full");
const only = args.find((a) => a.startsWith("--only="))?.split("=")[1];
const viewports = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "768", width: 768, height: 1024 },
  { name: "375", width: 375, height: 812, mobile: true },
].filter((v) => !only || only.split(",").includes(v.name));

mkdirSync("shots", { recursive: true });
const server = spawn("npx", ["astro", "preview", "--port", String(PORT)], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) { try { await fetch(BASE); break; } catch { await wait(250); } }

const browser = await chromium.launch();
let problems = 0;
try {
  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
    const page = await ctx.newPage();
    const errs = [];
    page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    page.on("pageerror", (e) => errs.push(String(e)));
    page.on("requestfailed", (r) => errs.push(`request failed: ${r.url()}`));
    page.on("response", (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
    await page.goto(BASE, { waitUntil: "networkidle" });
    await wait(2200);
    await page.screenshot({ path: `shots/${vp.name}-hero.png` });
    if (full) {
      // Scroll through so reveal animations fire, then capture the whole page.
      const h = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < h; y += vp.height / 2) { await page.evaluate((yy) => scrollTo(0, yy), y); await wait(120); }
      await wait(1200);
      await page.screenshot({ path: `shots/${vp.name}-full.png`, fullPage: true });
    }
    // Content (text, controls, media) that sticks out past the viewport, even if clipped by overflow-x: clip.
    const overflow = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const decorative = (el) => el.closest("[aria-hidden='true'], canvas, .overflow-x-auto");
      return [...document.querySelectorAll("main *, footer *")].filter((el) => {
        const r = el.getBoundingClientRect();
        if (!(r.width > 0 && r.right > w + 1) || decorative(el)) return false;
        const cs = getComputedStyle(el);
        return cs.position !== "fixed" && cs.position !== "absolute";
      })
        .slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${(el.className?.baseVal ?? el.className).toString().split(" ").slice(0, 3).join(".")} right=${Math.round(el.getBoundingClientRect().right)}`);
    });
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !i.loading?.includes("lazy")).map((i) => i.src));
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`[${vp.name}] errors=${errs.length} hscroll=${sw}px overflow=${overflow.length} broken=${broken.length}`);
    errs.forEach((e) => console.log("   ✗", e));
    overflow.forEach((o) => console.log("   ↔", o));
    broken.forEach((b) => console.log("   🖼", b));
    problems += errs.length + broken.length + overflow.length + (sw > 0 ? 1 : 0);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
process.exitCode = problems ? 1 : 0;
