import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";
import { finePointer, reducedMotion } from "../lib/env";

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!finePointer || reducedMotion) return;
    const el = dot.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); el.style.opacity = "1"; };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      if (!t) { el.classList.remove("is-big", "has-label"); return; }
      const text = t.dataset.cursor;
      el.classList.add("is-big");
      el.classList.toggle("has-label", !!text);
      if (label.current) label.current.textContent = text ?? "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", () => (el.style.opacity = "0"));
    document.documentElement.classList.add("has-cursor");
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!finePointer || reducedMotion) return null;
  return (
    <div className="cursor" ref={dot} aria-hidden="true">
      <span ref={label} />
    </div>
  );
}
