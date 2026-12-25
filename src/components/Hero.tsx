import { useEffect, useRef, useState } from "react";
import { gsap } from "../lib/scroll";
import { createFlow } from "../lib/flow";
import { createHalftone } from "../lib/halftone";
import { webglEffectsOn, reducedMotion, finePointer, webglAvailable } from "../lib/env";
import { profile } from "../content";

const LINES = ["ABHIN", "RAJ R"];
const FONT = '"Inter Tight Variable"';

function useClock() {
  const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setT(fmt()), 15000); return () => clearInterval(id); }, []);
  return t;
}

export default function Hero({ ready }: { ready: boolean }) {
  const wrap = useRef<HTMLElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const flow = useRef<ReturnType<typeof createFlow> | null>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const halftone = useRef<ReturnType<typeof createHalftone> | null>(null);
  const [hasPortraitGl] = useState(() => webglAvailable());
  const [gl, setGl] = useState(false);
  const [giveUp, setGiveUp] = useState(false);
  const [wantGl] = useState(() => webglEffectsOn());
  const time = useClock();

  // WebGL title: the name is drawn to a 2D canvas, then distorted around the cursor.
  useEffect(() => {
    if (!wantGl || !wrap.current) return;
    let dead = false;
    const timer = setTimeout(() => setGiveUp(true), 2500);
    const cvs = document.createElement("canvas");
    const draw = (w: number, h: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
      const ctx = cvs.getContext("2d")!;
      ctx.fillStyle = "#0b0b0c"; ctx.fillRect(0, 0, cvs.width, cvs.height);
      const fs = Math.min(w * 0.26, h * 0.36) * dpr;
      ctx.font = `800 ${fs}px ${FONT}`;
      ctx.textBaseline = "alphabetic";
      (ctx as any).letterSpacing = `${-0.04 * fs}px`;
      const pad = Math.max(24, w * 0.04) * dpr;
      const base2 = h * 0.78 * dpr;
      const base1 = base2 - fs * 0.84;
      ctx.fillStyle = "#ece9e2";
      ctx.fillText(LINES[0], pad, base1);
      ctx.fillText(LINES[1], pad, base2);
      const wd = ctx.measureText(LINES[1]).width;
      ctx.fillStyle = "#ff4d2e";
      ctx.fillText(".", pad + wd, base2);
    };
    document.fonts.load(`800 100px ${FONT}`).then(() => {
      if (dead || !wrap.current) return;
      flow.current = createFlow({ parent: wrap.current, source: cvs, onResize: draw, dots: true });
      // Starts hidden and split into colour channels; settles into place on entry.
      flow.current.uniforms.uFade.value = 0;
      flow.current.uniforms.uSplit.value = 0.025;
      setGl(true);
    });
    return () => { dead = true; clearTimeout(timer); flow.current?.destroy(); flow.current = null; };
  }, [wantGl]);

  // Halftone portrait: dots that melt into the photo around the cursor (roams by itself on touch screens).
  useEffect(() => {
    if (!hasPortraitGl || !wrap.current || !portrait.current) return;
    const mode = reducedMotion ? "still" : finePointer ? "pointer" : "auto";
    halftone.current = createHalftone({ parent: wrap.current, host: portrait.current, src: "/img/portrait.webp", mode });
    return () => { halftone.current?.destroy(); halftone.current = null; };
  }, [hasPortraitGl]);

  // Entrance, once the preloader has lifted.
  useEffect(() => {
    // Wait until the page is ready and the WebGL title has either started or been given up on.
    if (!ready || (wantGl && !gl && !giveUp)) return;
    if (reducedMotion) {
      gsap.set(".hero-fade, .hero-fallback", { opacity: 1 });
      if (halftone.current) { halftone.current.uniforms.uIntro.value = 1; halftone.current.kick(); }
      return;
    }
    const tl = gsap.timeline();
    if (flow.current && gl) {
      const u = flow.current.uniforms;
      tl.to(u.uFade, { value: 1, duration: 1.1, ease: "power2.out", onUpdate: () => flow.current?.kick() }, 0)
        .to(u.uSplit, { value: 0, duration: 1.6, ease: "expo.out", onUpdate: () => flow.current?.kick() }, 0);
    } else {
      tl.to(".hero-fallback", { opacity: 1, duration: 1, ease: "power2.out" }, 0);
    }
    // The portrait grows in alongside the name, with the same easing.
    const ht = halftone.current;
    if (ht) tl.to(ht.uniforms.uIntro, { value: 1, duration: 1.6, ease: "power2.out", onUpdate: () => ht.kick() }, 0.1);
    tl.fromTo(".hero-fade", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" }, 0.3);
    return () => { tl.kill(); };
  }, [ready, gl, giveUp, wantGl]);

  // Tell the name's shader where the portrait is, so the background dot grid does not light up behind it.
  useEffect(() => {
    if (!gl || !wrap.current || !portrait.current) return;
    const hero = wrap.current, box = portrait.current;
    const update = () => {
      const h = hero.getBoundingClientRect(), r = box.getBoundingClientRect();
      // Shader coordinates start at the bottom-left of the hero.
      const f = flow.current;
      if (!f) return;
      f.uniforms.uCalm.value = [r.left - h.left, h.bottom - r.bottom, r.right - h.left, h.bottom - r.top];
      f.kick();
    };
    update();
    const img = new Image();
    img.onload = () => flow.current?.setPortrait(img);
    img.src = "/img/portrait.webp";
    const ro = new ResizeObserver(update);
    ro.observe(hero); ro.observe(box);
    return () => ro.disconnect();
  }, [gl]);

  // Content drifts away as you scroll.
  useEffect(() => {
    if (reducedMotion || !over.current) return;
    const tween = gsap.to(over.current, {
      opacity: 0, y: -50, ease: "none",
      scrollTrigger: { trigger: wrap.current, start: "top top", end: "70% top", scrub: true },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, []);

  return (
    <section className="hero" id="top" ref={wrap}>
      <h1 className={gl ? "sr-only" : "hero-fallback"}>
        {LINES.map((l) => (<span key={l}>{l}<br /></span>))}
        <span className="sr-only">{profile.name}, {profile.role}</span>
      </h1>
      <div className="hero-portrait" ref={portrait} aria-hidden="true">
        {!hasPortraitGl && <img src="/img/portrait.webp" alt="" />}
      </div>
      <div className="hero-over" ref={over}>
        <div className="hero-top hero-fade">
          <span>Portfolio 2026</span>
          <span>{profile.location} · {time} IST</span>
        </div>
        <dl className="hero-meta hero-fade">
          <div><dt>Role</dt><dd>{profile.role}</dd></div>
          <div><dt>Based in</dt><dd>{profile.location}</dd></div>
        </dl>
        <div className="hero-bottom">
          <p className="hero-intro hero-fade">{profile.intro}</p>
          <span className="cue hero-fade">Scroll <b>↓</b></span>
        </div>
      </div>
    </section>
  );
}
