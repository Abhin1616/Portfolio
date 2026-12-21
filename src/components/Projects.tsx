import { Fragment, useEffect, useRef } from "react";
import { gsap, SplitText, ScrollTrigger } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { projects } from "../content";

type P = (typeof projects)[number];

function Media({ p }: { p: P }) {
  return (
    <a className="media" href={p.live} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`}>
      <img src={p.image} alt={`${p.name} screenshot`} loading="lazy" />
    </a>
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !root.current) return;
    const mm = gsap.matchMedia(root);
    const splits: SplitText[] = [];
    mm.add("(min-width: 900px)", () => {
      const panels = gsap.utils.toArray<HTMLElement>(".panel");
      panels.forEach((panel, i) => {
        const inner = panel.querySelector<HTMLElement>(".panel-inner")!;
        const title = panel.querySelector<HTMLElement>(".p-name")!;
        const media = panel.querySelector<HTMLElement>(".media")!;
        const sp = new SplitText(title, { type: "chars" });
        splits.push(sp);
        gsap.from(sp.chars, { yPercent: 110, opacity: 0, stagger: 0.03, duration: 0.9, ease: "expo.out",
          scrollTrigger: { trigger: panel, start: "top 60%" } });
        gsap.fromTo(media, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut",
          scrollTrigger: { trigger: panel, start: "top 60%" } });
        gsap.from(panel.querySelectorAll(".p-fade"), { opacity: 0, y: 30, stagger: 0.08, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: panel, start: "top 55%" } });
        if (i < panels.length - 1) {
          // The next card slides over this one: it shrinks a little, dims, and its title tab shows up at the top.
          const trig = { trigger: panels[i + 1], start: "top bottom", end: "top " + (i + 1) * 52 + "px", scrub: true };
          gsap.to(inner, { scale: 0.94, opacity: 0.3, ease: "none", transformOrigin: "50% 0%", scrollTrigger: trig });
          gsap.fromTo(panel.querySelector(".panel-tab"), { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: trig });
        }
      });
      return () => splits.forEach((s) => s.revert());
    });
    mm.add("(max-width: 899px)", () => {
      gsap.utils.toArray<HTMLElement>(".panel").forEach((panel) => {
        gsap.from(panel.querySelectorAll(".p-fade, .media, .p-name"), { opacity: 0, y: 40, stagger: 0.08, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: panel, start: "top 75%" } });
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section className="work" id="work" ref={root}>
      <div className="work-head">
        <p className="eyebrow">Projects</p>
        <span className="work-count">Scroll</span>
      </div>
      {projects.map((p, i) => (
        <Fragment key={p.name}>
        {i > 0 && <div className="dwell" aria-hidden="true" />}
        <article className="panel" style={{ ["--i" as string]: i }}>
          <div className="panel-tab" aria-hidden="true"><span>{p.index}</span><b>{p.name}</b></div>
          <div className="panel-inner">
            <div className="panel-text">
              <span className="p-index p-fade">{p.index}</span>
              <h3 className="p-name">{p.name}</h3>
              <p className="p-desc p-fade">{p.description}</p>
              <ul className="p-list p-fade">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              <ul className="p-stack p-fade">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
              <div className="p-links p-fade">
                <a className="btn btn-fill" href={p.live} target="_blank" rel="noreferrer">Live site <span>↗</span></a>
                <a className="btn" href={p.code} target="_blank" rel="noreferrer">Source code <span>↗</span></a>
              </div>
            </div>
            <Media p={p} />
          </div>
        </article>
        </Fragment>
      ))}
      <div className="dwell dwell-end" aria-hidden="true" />
    </section>
  );
}
