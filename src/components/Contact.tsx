import { useEffect, useRef, useState } from "react";
import { gsap, SplitText } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { profile } from "../content";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (reducedMotion || !head.current || !root.current) return;
    const split = new SplitText(head.current, { type: "words,chars" });
    const ctx = gsap.context(() => {
      gsap.from(split.chars, { yPercent: 120, stagger: 0.025, duration: 1, ease: "expo.out",
        scrollTrigger: { trigger: head.current, start: "top 80%" } });
      gsap.from(".c-fade", { opacity: 0, y: 30, stagger: 0.1, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: ".c-row", start: "top 90%" } });
    }, root);
    return () => { ctx.revert(); split.revert(); };
  }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { window.location.href = `mailto:${profile.email}`; }
  };

  return (
    <section className="contact" id="contact" ref={root}>
      <p className="eyebrow">Contact</p>
      <h2 className="c-title" ref={head}>Get in touch.</h2>
      <div className="c-row">
        <button className="c-mail c-fade" onClick={copy}>
          {profile.email}<span aria-live="polite">{copied ? "Copied ✓" : "Click to copy"}</span>
        </button>
        <div className="c-links c-fade">
          <a className="btn btn-fill" href={profile.resume} download>Download resume <span>↓</span></a>
          {!profile.linkedin.startsWith("TODO") && (
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a>
          )}
          <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
        </div>
      </div>
      <footer className="foot">
        <span>© 2026 {profile.name}</span>
      </footer>
    </section>
  );
}
