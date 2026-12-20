# Portfolio

Personal portfolio: a scroll-driven site with a WebGL cursor-reactive hero, a pinned "Journey" timeline, project panels and a contact footer.

**Stack:** React, TypeScript, Vite, GSAP (ScrollTrigger, SplitText), Lenis, OGL.

## Run
```
npm install
npm run dev
```

## Edit your content
Every word on the page is in `src/content.ts`. Search for `TODO` and replace each one (LinkedIn link, school, polytechnic and college details). Replace `public/Abhin_Raj_R_Resume.pdf` with your final resume under the same name.

## How the effects work
- `src/lib/flow.ts`: a mouse-driven flowmap that distorts a texture and splits its colour channels. The hero name (drawn on a 2D canvas) and the project screenshots use it.
- WebGL is used only with a mouse, a working GPU and no reduced-motion setting. Phones and reduced-motion users get plain text and images.
- `Journey.tsx`: pins on wide screens and scrolls sideways; on phones it becomes a vertical path.
- Rendering stops when the effect is off screen or the ripple has faded.

## Deploy
Import the repo into Vercel. The framework preset is Vite and no settings are needed.
