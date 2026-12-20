import { useEffect, useRef } from "react";
import { gsap, lenis } from "../lib/scroll";
import { reducedMotion } from "../lib/env";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion) { onDone(); root.current?.remove(); return; }
    lenis?.stop();
    const n = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => { root.current?.remove(); lenis?.start(); },
    });
    tl.to(n, { v: 100, duration: 1.4, ease: "power2.inOut", onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0"); } })
      .from(".pre-name span", { yPercent: 110, stagger: 0.05, duration: 0.7, ease: "power3.out" }, 0.1)
      .to(".pre-name span", { yPercent: -110, stagger: 0.03, duration: 0.5, ease: "power3.in" }, 1.5)
      .add(() => onDone(), 1.75)
      .to(root.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 1.8);
    return () => { tl.kill(); lenis?.start(); };
  }, [onDone]);

  const letters = "ABHIN RAJ R".split("");
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="pre-name">
        {letters.map((c, i) => (
          <b key={i} className="pre-mask"><span>{c === " " ? "\u00A0" : c}</span></b>
        ))}
      </div>
      <span className="pre-count" ref={count}>000</span>
    </div>
  );
}
