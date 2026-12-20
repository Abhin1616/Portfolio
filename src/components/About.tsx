import { useEffect, useRef } from "react";
import { gsap, SplitText } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { about } from "../content";

export default function About() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (reducedMotion || !text.current) return;
    const split = new SplitText(text.current, { type: "words" });
    const ctx = gsap.context(() => {
      gsap.fromTo(split.words, { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: "none",
        scrollTrigger: { trigger: text.current, start: "top 82%", end: "bottom 45%", scrub: true },
      });
      gsap.from(".fact", {
        opacity: 0, y: 30, stagger: 0.12, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: ".facts", start: "top 85%" },
      });
    }, root);
    return () => { ctx.revert(); split.revert(); };
  }, []);

  return (
    <section className="about" id="about" ref={root}>
      <p className="eyebrow about-label">About</p>
      <p className="about-text" ref={text}>{about.text}</p>
      <dl className="facts">
        {about.facts.map(([k, v]) => (
          <div className="fact" key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
    </section>
  );
}
