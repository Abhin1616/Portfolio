import { useEffect, useRef } from "react";
import { gsap, lenis } from "../lib/scroll";
import { reducedMotion } from "../lib/env";

// A plain loader: a big counter and a thin bar, then the curtain lifts.
export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion) { onDone(); root.current?.remove(); return; }
    lenis?.stop();
    const n = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => { root.current?.remove(); lenis?.start(); } });
    tl.to(n, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${n.v / 100})`;
      } })
      .to(".pre-count, .pre-label", { opacity: 0, duration: 0.3 }, 1.35)
      .add(() => onDone(), 1.5)
      .to(root.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 1.5);
    return () => { tl.kill(); lenis?.start(); };
  }, [onDone]);

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <span className="pre-label">Abhin Raj R · Portfolio</span>
      <span className="pre-count" ref={count}>000</span>
      <i className="pre-bar"><b ref={bar} /></i>
    </div>
  );
}
