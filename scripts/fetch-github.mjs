// Build-time GitHub snapshot: profile stats, top repos and the contribution calendar.
// Writes src/data/github.json. If the network or token is unavailable, the committed
// snapshot is kept so the build never fails because of GitHub.
import { writeFileSync, existsSync } from "node:fs";
import { execSync, execFileSync } from "node:child_process";

const USER = "maddy333";
const OUT = new URL("../src/data/github.json", import.meta.url);

let token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
if (!token) { try { token = execSync("gh auth token", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch {} }
const headers = { "User-Agent": "portfolio-build", Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) };

// Prefer the gh CLI (present locally and on GitHub Actions runners); fall back to fetch.
const hasGh = (() => { try { execSync("gh --version", { stdio: "ignore" }); return !!token; } catch { return false; } })();
async function rest(path) {
  if (hasGh) return JSON.parse(execFileSync("gh", ["api", path], { env: { ...process.env, GH_TOKEN: token }, maxBuffer: 1 << 24 }).toString());
  const r = await fetch(`https://api.github.com/${path}`, { headers });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}
async function graphql(query, variables) {
  if (hasGh) {
    const args = Object.entries(variables).flatMap(([k, v]) => ["-f", `${k}=${v}`]);
    return JSON.parse(execFileSync("gh", ["api", "graphql", "-f", `query=${query}`, ...args], { env: { ...process.env, GH_TOKEN: token }, maxBuffer: 1 << 24 }).toString());
  }
  const r = await fetch("https://api.github.com/graphql", { method: "POST", headers, body: JSON.stringify({ query, variables }) });
  return r.json();
}

async function main() {
  const user = await rest(`users/${USER}`);
  const repos = await rest(`users/${USER}/repos?per_page=100&type=owner&sort=pushed`);
  const own = repos.filter((r) => !r.fork && !r.private);
  const langs = {};
  for (const r of own) if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;

  let calendar = null;
  if (token) {
    const q = `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
    const j = await graphql(q, { u: USER });
    const c = j?.data?.user?.contributionsCollection?.contributionCalendar;
    if (c) calendar = { total: c.totalContributions, weeks: c.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])) };
  }

  const data = {
    fetchedAt: new Date().toISOString(),
    publicRepos: own.length,
    followers: user.followers,
    stars: own.reduce((s, r) => s + r.stargazers_count, 0),
    languages: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 6),
    recent: own.filter((r) => ![USER, `${USER}.github.io`].includes(r.name)).slice(0, 4).map((r) => ({ name: r.name, url: r.html_url, description: r.description, language: r.language, stars: r.stargazers_count, pushedAt: r.pushed_at })),
    calendar,
  };
  writeFileSync(OUT, JSON.stringify(data, null, 1) + "\n");
  console.log(`[github] snapshot written: ${data.publicRepos} repos, calendar=${calendar ? calendar.total : "none"}`);
}

main().catch((e) => {
  console.warn(`[github] fetch failed (${e.message}); ${existsSync(OUT) ? "keeping committed snapshot" : "writing empty snapshot"}`);
  if (!existsSync(OUT)) writeFileSync(OUT, JSON.stringify({ fetchedAt: null, publicRepos: 0, followers: 0, stars: 0, languages: [], recent: [], calendar: null }) + "\n");
});
