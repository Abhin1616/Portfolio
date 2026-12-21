# Portfolio

My personal portfolio: a scroll-driven site with a cursor-reactive WebGL hero, a pinned horizontal "Journey" timeline, stacked project cards, skills and contact.

**Live:** [abhinrajr.pages.dev](https://abhinrajr.pages.dev)

**Stack:** React, TypeScript, Vite, GSAP (ScrollTrigger, SplitText), Lenis, OGL.

## Run
```
npm install
npm run dev      # local dev server
npm run build    # type-check and production build
npm run lint     # oxlint
```

## Edit the content
Every word on the page lives in `src/content.ts` (profile, about, journey, projects, skills).

## Structure
```
src/
  App.tsx            page order and the "ready" gate (fonts loaded)
  content.ts         all copy and links
  components/        Nav, Hero, About, Journey, Projects, Skills, Contact
  lib/
    scroll.ts        Lenis smooth scroll wired to the GSAP ticker
    flow.ts          WebGL flowmap used by the hero name
    env.ts           reduced-motion, pointer and WebGL checks
resume/              resume.tex (hand-written) and data.tex (generated)
scripts/             resume-data.mjs, builds data.tex from content.ts
public/              favicon, project screenshots, resume PDF
```

## Resume
The resume is written in LaTeX in `resume/resume.tex`. Your name, links, education, skills and project links come from `src/content.ts` through `scripts/resume-data.mjs`, which writes `resume/data.tex`. The bullet points and the internship are written by hand in `resume.tex`.

A GitHub Action (`.github/workflows/resume.yml`) rebuilds the PDF whenever `resume.tex`, `content.ts` or the script changes, checks it is one page, and saves it to `public/Abhin_Raj_R_Resume.pdf`. The host redeploys on that commit, so the "Download resume" link always serves the latest version.

- One-time setup: in the GitHub repo, Settings, Actions, General, Workflow permissions, choose "Read and write permissions".
- To edit: change `resume/resume.tex`, commit and push. To preview without waiting, paste `resume.tex` and `data.tex` into Overleaf.
- To build locally (needs TeX Live): `node --experimental-strip-types scripts/resume-data.mjs`, then `pdflatex` inside `resume/`.

## How the effects work
- **Hero:** the name is drawn to a 2D canvas, then a flowmap shader distorts it around the cursor and splits the colour channels. The dot grid is drawn in the same shader.
- **Fallbacks:** WebGL runs only with a mouse, a working GPU and no reduced-motion setting. Everyone else gets plain text and images.
- **Journey:** pins on wide screens and scrolls sideways, resting briefly on each stop. On phones it becomes a vertical path.
- **Projects:** sticky cards. The next card slides over the previous one, which shrinks and dims.
- **Performance:** rendering pauses when the effect is off screen or the ripple has faded.

## Deploy
Hosted on Cloudflare Pages, connected to this repo, so every push to `master` redeploys.

- Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
- If a build fails on the Node version, set the environment variable `NODE_VERSION` to `22` in the Pages project settings.
