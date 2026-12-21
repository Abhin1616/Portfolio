import { useEffect, useRef, useState } from "react";
import { gsap } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { profile } from "../content";
import { scrollToId } from "../lib/scroll";

const Icon = {
  mail: (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>),
  github: (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.2-3.3-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.1-.2-4.3-1.1-4.3-4.7 0-1 .4-1.9 1-2.5-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.8 0c1.8-1.2 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.5 1 2.5 0 3.6-2.2 4.4-4.3 4.6.3.3.6.9.6 1.7v2.5c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5Z" /></svg>),
  linkedin: (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2.5" /><path d="M8 10.5V16M8 7.8v.1M12 16v-5.5M12 13c0-1.5 1-2.6 2.3-2.6S16.5 11.3 16.5 13v3" /></svg>),
  resume: (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" /></svg>),
};

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (reducedMotion || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".c-fade", { opacity: 0, y: 28, stagger: 0.09, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 60%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { window.location.href = `mailto:${profile.email}`; }
  };

  const rows: { icon: keyof typeof Icon; label: string; value: string; href: string; ext?: boolean; dl?: boolean }[] = [
    { icon: "github", label: "GitHub", value: profile.github.replace("https://", ""), href: profile.github, ext: true },
  ];
  if (!profile.linkedin.startsWith("TODO")) rows.push({ icon: "linkedin", label: "LinkedIn", value: profile.linkedin.replace("https://www.", "").replace("https://", ""), href: profile.linkedin, ext: true });
  rows.push({ icon: "resume", label: "Resume", value: "Download PDF", href: profile.resume, dl: true });

  return (
    <section className="contact" id="contact" ref={root}>
      <div className="c-grid">
        <div className="c-left">
          <p className="eyebrow c-fade">Contact</p>
          <h2 className="c-title c-fade">Get in touch.</h2>
          <p className="c-text c-fade">Open to junior full-stack and backend roles. Email is the quickest way to reach me.</p>
          <div className="c-mailrow c-fade">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button className={`c-copy ${copied ? "is-done" : ""}`} onClick={copy} aria-live="polite">{copied ? "Copied ✓" : "Copy"}</button>
            <a className="c-copy" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${profile.email}`} target="_blank" rel="noreferrer">Gmail ↗</a>
          </div>
        </div>
        <ul className="c-links c-fade">
          {rows.map((r) => (
            <li key={r.label}>
              <a href={r.href} {...(r.ext ? { target: "_blank", rel: "noreferrer" } : {})} {...(r.dl ? { download: true } : {})}>
                <span className="c-ico">{Icon[r.icon]}</span>
                <span className="c-lab"><b>{r.label}</b><small>{r.value}</small></span>
                <span className="c-arrow">{r.dl ? "↓" : "↗"}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <footer className="foot">
        <span>© 2026 {profile.name}</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }}>Back to top ↑</a>
      </footer>
    </section>
  );
}
