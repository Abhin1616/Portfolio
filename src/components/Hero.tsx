import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "../lib/scroll";
import { createFlow } from "../lib/flow";
import { useWebglEffects, reducedMotion } from "../lib/env";
import { profile } from "../content";

const LINES = ["ABHIN", "RAJ R"];
const FONT = '"Inter Tight Variable"';

export default function Hero({ ready }: { ready: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const flow = useRef<ReturnType<typeof createFlow> | null>(null);
  const [gl, setGl] = useState(false);

  // WebGL title: the name is drawn to a 2D canvas, then distorted around the cursor.
  useEffect(() => {
    if (!useWebglEffects() || !wrap.current) return;
    let dead = false;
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
      flow.current = createFlow({ parent: wrap.current, source: cvs, onResize: draw, strength: 0.14 });
      flow.current.uniforms.uShift.value = 0.5;
      setGl(true);
    });
    return () => { dead = true; flow.current?.destroy(); flow.current = null; };
  }, []);

  // Entrance, once the preloader has lifted.
  useEffect(() => {
    if (!ready) return;
    const tl = gsap.timeline({ delay: reducedMotion ? 0 : 0.1 });
    if (flow.current && gl) {
      const u = flow.current.uniforms.uShift;
      tl.to(u, { value: 0, duration: 1.6, ease: "expo.out", onUpdate: () => flow.current?.kick() }, 0);
    } else if (!reducedMotion) {
      tl.from(".hero-fallback span", { yPercent: 110, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0);
    }
    if (!reducedMotion) tl.from(".hero-fade", { opacity: 0, y: 24, duration: 1, stagger: 0.1, ease: "power3.out" }, 0.5);
    return () => { tl.kill(); };
  }, [ready, gl]);

  // Content drifts away as you scroll.
  useEffect(() => {
    if (reducedMotion || !over.current) return;
    const tween = gsap.to(over.current, {
      opacity: 0, y: -60, ease: "none",
      scrollTrigger: { trigger: wrap.current, start: "top top", end: "70% top", scrub: true },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, []);

  useEffect(() => { ScrollTrigger.refresh(); }, [gl]);

  return (
    <section className="hero" id="top" ref={wrap}>
      <h1 className={gl ? "sr-only" : "hero-fallback"}>
        {LINES.map((l) => (<span key={l} className="mask"><span>{l}</span></span>))}
        <span className="sr-only">{profile.name}, {profile.role}</span>
      </h1>
      <div className="hero-over" ref={over}>
        <div className="hero-top hero-fade">
          <span>Portfolio</span>
          <span>{profile.location} · 2026</span>
        </div>
        <div className="hero-bottom">
          <p className="hero-intro hero-fade">
            <em>{profile.role}.</em> {profile.intro}
          </p>
          <div className="hero-side hero-fade">
            <span className="avail"><i /> Open to junior roles</span>
            <span className="cue">Scroll <b>↓</b></span>
          </div>
        </div>
      </div>
    </section>
  );
}
