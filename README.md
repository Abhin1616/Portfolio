# Portfolio

My personal portfolio: a scroll-driven site with a cursor-reactive WebGL hero, a pinned horizontal "Journey" timeline, stacked project cards, skills and contact.

Live: [https://abhinrajr.pages.dev](https://abhinrajr.pages.dev)

**Stack:** React, TypeScript, Vite, GSAP (ScrollTrigger, SplitText), Lenis, OGL.

## Run
```
npm install
npm run dev      # local dev server
npm run build    # type-check and production build
npm run lint     # oxlint
```

## Edit the content
Every word on the page lives in `src/content.ts` (profile, about, journey, projects, skills). The resume is `public/Abhin_Raj_R_Resume.pdf`; replace it with the same file name.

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
public/              favicon, project screenshots, resume
```

## How the effects work
- **Hero:** the name is drawn to a 2D canvas, then a flowmap shader distorts it around the cursor and splits the colour channels. The dot grid is drawn in the same shader.
- **Fallbacks:** WebGL runs only with a mouse, a working GPU and no reduced-motion setting. Everyone else gets plain text and images.
- **Journey:** pins on wide screens and scrolls sideways, resting briefly on each stop. On phones it becomes a vertical path.
- **Projects:** sticky cards. The next card slides over the previous one, which shrinks and dims.
- **Performance:** rendering pauses when the effect is off screen or the ripple has faded.

## Deploy
Deployed on Cloudflare Pages from master with npm run build (output: dist).
