import { useEffect, useRef } from "react";
import { reducedMotion } from "../lib/env";

const CHARS = " .:-=+*#%@";

// A field of text characters that swells like a wave and lights up around the pointer.
export default function AsciiWave() {
  const wrap = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current, c = cvs.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const FS = 14, CW = 8.4, CH = 16;
    let w = 0, h = 0, cols = 0, rows = 0, raf = 0, visible = false;
    const mouse = { c: -99, r: -99 };

    const resize = () => {
      w = el.clientWidth; h = el.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CW); rows = Math.ceil(h / CH);
      draw(performance.now());
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${FS}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          let v = Math.sin(q * 0.09 + t * 0.0012) * 0.5 + Math.sin(r * 0.5 + q * 0.05 - t * 0.0009) * 0.5 + Math.sin((q + r * 2) * 0.04 + t * 0.0006) * 0.4;
          v = (v + 1.4) / 2.8;
          const d = Math.hypot(q - mouse.c, (r - mouse.r) * 2);
          const near = Math.max(0, 1 - d / 12);
          v = Math.min(1, v + near * 0.55);
          const idx = Math.floor(v * (CHARS.length - 1));
          if (idx === 0) continue;
          ctx.fillStyle = near > 0.25 ? `rgba(255, 77, 46, ${0.4 + near * 0.6})` : `rgba(236, 233, 226, ${0.1 + v * 0.45})`;
          ctx.fillText(CHARS[idx], q * CW, r * CH);
        }
      }
    };

    let last = 0;
    const loop = (t: number) => {
      raf = 0;
      if (!visible) return;
      if (t - last > 33) { draw(t); last = t; } // about 30 frames a second
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.c = (e.clientX - r.left) / CW; mouse.r = (e.clientY - r.top) / CH;
    };
    const leave = () => { mouse.c = -99; mouse.r = -99; };

    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);
    let io: IntersectionObserver | undefined;
    if (!reducedMotion) {
      io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); });
      io.observe(el);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io?.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  return (<div className="ascii" ref={wrap} aria-hidden="true"><canvas ref={cvs} /></div>);
}
