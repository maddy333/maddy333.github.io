# maddy333.github.io

Personal portfolio of **Madhav Mohan**, Senior Machine Learning Engineer (Agentic AI, Generative AI, Multi-Agent Systems).
Live at **https://maddy333.github.io**.

Static site built with [Astro](https://astro.build), TypeScript and Tailwind CSS v4. No framework runtime ships to the
browser: the interactive parts (neural-network background, point-cloud avatar, architecture flow, terminal) are small
vanilla TypeScript modules (~10 KB gzipped in total).

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + static build into dist/ (refreshes the GitHub snapshot first)
npm run shots      # Playwright visual QA: 1440/1280/768/375 screenshots + console/overflow/broken-image checks
node scripts/og.mjs  # re-render public/og.png
```

## Where things live

| What | File |
|---|---|
| All content (experience, projects, skills, certifications) | `src/data/site.ts` |
| GitHub activity snapshot (written at build time) | `src/data/github.json` ← `scripts/fetch-github.mjs` |
| Sections | `src/components/*.astro` |
| Canvas effects, terminal, interactions | `src/scripts/*.ts` |

To show a **Download resume** button, put the PDF in `public/` and set `resume` in `src/data/site.ts`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/` to GitHub Pages
(Settings → Pages → Source: **GitHub Actions**). A weekly scheduled run refreshes the GitHub activity data.
