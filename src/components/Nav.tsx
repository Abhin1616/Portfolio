import { useEffect, useRef } from "react";
import { scrollToId, gsap, ScrollTrigger } from "../lib/scroll";
import { profile } from "../content";

export default function Nav() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => { if (bar.current) gsap.set(bar.current, { scaleX: self.progress }); },
    });
    return () => st.kill();
  }, []);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id); };
  return (
    <>
      <div className="progress" ref={bar} />
      <header className="nav">
        <a href="#top" className="nav-logo" onClick={go("top")} aria-label="Back to top">AR<i>.</i></a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#work" onClick={go("work")}>Work</a>
          <a href="#journey" onClick={go("journey")}>Journey</a>
          <a href="#contact" onClick={go("contact")}>Contact</a>
          <a href={profile.resume} className="nav-resume" download>Resume</a>
        </nav>
      </header>
    </>
  );
}
