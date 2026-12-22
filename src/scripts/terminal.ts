// A small, honest terminal: every answer comes from the same data the page renders.
import { site, skillGroups, featured, moreProjects, experience, certifications, education } from "../data/site";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const c = (cls: string, s: string) => `<span class="${cls}">${esc(s)}</span>`;
const link = (href: string, text: string) => `<a class="text-sky underline decoration-sky/30 underline-offset-2 hover:text-mint" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;

const allProjects = [...featured, ...moreProjects];
const projectKey = (slug: string) => slug.toLowerCase();

type Cmd = { desc: string; run: (args: string[]) => string | null };

export function initTerminal() {
  const out = document.getElementById("term-out");
  const form = document.getElementById("term-form") as HTMLFormElement | null;
  const input = document.getElementById("term-in") as HTMLInputElement | null;
  const box = document.getElementById("term");
  if (!out || !form || !input || !box) return;

  const history: string[] = [];
  let hIdx = 0;

  const commands: Record<string, Cmd> = {
    help: {
      desc: "list commands",
      run: () =>
        Object.entries(commands)
          .map(([k, v]) => `  ${c("text-mint", k.padEnd(12))}${c("text-fog-400", v.desc)}`)
          .join("\n") + `\n\n${c("text-fog-400", "Tip: ↑/↓ for history, Tab to complete.")}`,
    },
    whoami: {
      desc: "who is this",
      run: () =>
        `${c("text-fog-100 font-semibold", site.name)}\n${site.title} @ ${site.company} · ${site.location}\n${c("text-fog-400", site.roles.join(" · "))}\n\n${esc(site.description)}`,
    },
    skills: {
      desc: "technical skills by area",
      run: () => skillGroups.map((g) => `${c("text-sky", "▸ " + g.title)}\n  ${esc(g.skills.map((s) => s.name).join(" · "))}`).join("\n"),
    },
    projects: {
      desc: "list projects",
      run: () =>
        allProjects
          .map((p) => `${c("text-mint", projectKey(p.slug).padEnd(15))}${esc(p.title)}`)
          .join("\n") + `\n\n${c("text-fog-400", "Run: stack <name> · open <name>")}`,
    },
    stack: {
      desc: "stack of a project",
      run: ([name]) => {
        const p = allProjects.find((x) => projectKey(x.slug) === (name || "").toLowerCase());
        if (!p) return `${c("text-amber", "usage:")} stack <${allProjects.map((x) => projectKey(x.slug)).join("|")}>`;
        return `${c("text-fog-100 font-semibold", p.title)}\n${esc(p.summary)}\n\n${p.stack.map((s) => c("text-sky", `[${s}]`)).join(" ")}${p.highlights.length ? "\n\n" + p.highlights.slice(0, 3).map((h) => `  ${c("text-mint", "✓")} ${esc(h)}`).join("\n") : ""}`;
      },
    },
    open: {
      desc: "open a repo on GitHub",
      run: ([name]) => {
        const p = allProjects.find((x) => projectKey(x.slug) === (name || "").toLowerCase());
        if (!p) return `${c("text-amber", "usage:")} open <${allProjects.map((x) => projectKey(x.slug)).join("|")}>`;
        window.open(p.repo, "_blank", "noopener");
        return `Opening ${link(p.repo, p.repo.replace("https://", ""))} …`;
      },
    },
    experience: {
      desc: "career timeline",
      run: () => experience.map((e) => `${c("text-sky", e.period.padEnd(22))}${esc(e.role)} ${c("text-fog-400", "@ " + e.company)}`).join("\n"),
    },
    education: {
      desc: "degree & certifications",
      run: () =>
        `${c("text-sky", "▸ " + education.degree)} — ${esc(education.school)}\n` +
        certifications.map((x) => `${c("text-mint", "✓")} ${esc(x.name)} ${c("text-fog-400", "(" + x.issuer + ")")}`).join("\n"),
    },
    contact: {
      desc: "how to reach me",
      run: () => `email     ${link("mailto:" + site.email, site.email)}\nlinkedin  ${link(site.linkedin, site.linkedin.replace("https://www.", ""))}\ngithub    ${link(site.github, site.github.replace("https://", ""))}`,
    },
    clear: { desc: "clear the screen", run: () => { out.innerHTML = ""; return null; } },
  };
  const aliases: Record<string, string> = { ls: "projects", cv: "experience", about: "whoami", "?": "help", certs: "education" };

  function print(html: string, cls = "") {
    const div = document.createElement("div");
    div.className = `whitespace-pre-wrap break-words ${cls}`;
    div.innerHTML = html;
    out!.appendChild(div);
    box!.scrollTop = box!.scrollHeight;
  }

  function exec(raw: string) {
    const line = raw.trim();
    print(`${c("text-mint", "❯")} ${c("text-sky", "~")} ${esc(line)}`, "mt-2 first:mt-0");
    if (!line) return;
    history.push(line);
    hIdx = history.length;
    const [name, ...args] = line.split(/\s+/);
    const key = aliases[name.toLowerCase()] ?? name.toLowerCase();
    if (key === "sudo") return print(c("text-amber", "Nice try. The agents need human approval for that. 🙂"));
    const cmd = commands[key];
    if (!cmd) return print(`${c("text-amber", "command not found:")} ${esc(name)} · try ${c("text-mint", "help")}`);
    const res = cmd.run(args);
    if (res) print(res, "text-fog-300");
  }

  print(
    `${c("text-fog-400", "Last login: just now on ttys001")}\n${c("text-fog-100", "Welcome. This terminal explores the same data as the page.")}\nType ${c("text-mint", "help")} or tap a command below.`,
  );

  // Run one command on first view so the panel isn't empty.
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    if (!history.length) exec("whoami");
  }, { threshold: 0.4 }).observe(box);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    exec(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] ?? ""; }
    else if (e.key === "Tab") {
      const v = input.value.toLowerCase();
      const [head, arg] = v.split(/\s+/);
      if (arg !== undefined) {
        const hit = allProjects.map((p) => projectKey(p.slug)).find((s) => s.startsWith(arg));
        if (hit) { e.preventDefault(); input.value = `${head} ${hit}`; }
      } else {
        const hit = Object.keys(commands).find((k) => k.startsWith(v));
        if (hit && v) { e.preventDefault(); input.value = hit; }
      }
    }
  });
  box.addEventListener("click", (e) => {
    if (!(e.target as HTMLElement).closest("a") && !getSelection()?.toString()) input.focus({ preventScroll: true });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-cmd]").forEach((b) =>
    b.addEventListener("click", () => { exec(b.dataset.cmd!); }),
  );
}
