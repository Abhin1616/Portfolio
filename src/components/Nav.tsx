import { useEffect, useRef, useState } from "react";
import { scrollToId, gsap, ScrollTrigger } from "../lib/scroll";
import { profile } from "../content";

const LINKS = [
  ["about", "About"],
  ["journey", "Journey"],
  ["work", "Work"],
  ["contact", "Contact"],
] as const;

export default function Nav() {
  const bar = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");

  useEffect(() => {
    const made: ScrollTrigger[] = [];
    made.push(ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => {
        if (bar.current) gsap.set(bar.current, { scaleX: self.progress });
        // Slides away when scrolling down, comes back when scrolling up.
        nav.current?.classList.toggle("is-hidden", self.direction === 1 && window.scrollY > 320);
      },
    }));
    LINKS.forEach(([id]) => {
      const el = document.getElementById(id);
      if (!el) return;
      made.push(ScrollTrigger.create({
        trigger: el, start: "top 50%", end: "bottom 50%", refreshPriority: -1,
        onToggle: (self) => { if (self.isActive) setActive(id); else setActive((a) => (a === id ? "" : a)); },
      }));
    });
    const about = document.getElementById("about");
    if (about) made.push(ScrollTrigger.create({
      trigger: about, start: "top 40px", end: "bottom 40px", refreshPriority: -1,
      onToggle: (self) => nav.current?.classList.toggle("on-light", self.isActive),
    }));
    return () => made.forEach((t) => t.kill());
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id); };
  return (
    <>
      <div className="progress" ref={bar} />
      <header className="nav" ref={nav}>
        <a href="#top" className="nav-logo" onClick={go("top")} aria-label="Back to top">AR</a>
        <nav className="nav-links" aria-label="Sections">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={go(id)} className={active === id ? "is-active" : ""}>{label}</a>
          ))}
        </nav>
        <a href={profile.resume} className="nav-resume" download>Resume <b>↓</b></a>
      </header>
    </>
  );
}
