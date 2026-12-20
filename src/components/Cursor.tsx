import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";
import { finePointer, reducedMotion } from "../lib/env";

// A small dot that sits exactly on the pointer, plus a ring that trails slightly behind it.
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!finePointer || reducedMotion) return;
    const d = dot.current!, r = ring.current!;
    const xTo = gsap.quickTo(r, "x", { duration: 0.18, ease: "power3" });
    const yTo = gsap.quickTo(r, "y", { duration: 0.18, ease: "power3" });
    let shown = false;
    const move = (e: PointerEvent) => {
      d.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      xTo(e.clientX); yTo(e.clientY);
      if (!shown) { shown = true; d.style.opacity = "1"; r.style.opacity = "1"; gsap.set(r, { x: e.clientX, y: e.clientY }); }
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      r.classList.toggle("is-big", !!t);
      const text = t?.dataset.cursor ?? "";
      r.classList.toggle("has-label", !!text);
      if (label.current) label.current.textContent = text;
      d.classList.toggle("is-hidden", !!text);
    };
    const out = () => { d.style.opacity = "0"; r.style.opacity = "0"; shown = false; };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", out);
    document.documentElement.classList.add("has-cursor");
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", out);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!finePointer || reducedMotion) return null;
  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true"><span ref={label} /></div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  );
}
