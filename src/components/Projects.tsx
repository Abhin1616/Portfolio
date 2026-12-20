import { useEffect, useRef } from "react";
import { gsap, SplitText, ScrollTrigger } from "../lib/scroll";
import { createFlow } from "../lib/flow";
import { useWebglEffects, reducedMotion } from "../lib/env";
import { projects } from "../content";

type P = (typeof projects)[number];

function Media({ p }: { p: P }) {
  const box = useRef<HTMLAnchorElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!useWebglEffects() || !box.current || !img.current) return;
    let flow: ReturnType<typeof createFlow> | null = null;
    const image = img.current;
    const make = () => {
      if (flow || !box.current) return;
      flow = createFlow({ parent: box.current, source: image, cover: true, strength: 0.16 });
      image.style.opacity = "0";
    };
    if (image.complete && image.naturalWidth) make(); else image.addEventListener("load", make, { once: true });
    return () => { image.removeEventListener("load", make); flow?.destroy(); };
  }, []);

  return (
    <a className="media" href={p.live} target="_blank" rel="noreferrer" data-cursor="Open" ref={box} aria-label={`Open ${p.name}`}>
      <img ref={img} src={p.image} alt={`${p.name} screenshot`} loading="lazy" />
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
          gsap.to(inner, { scale: 0.92, opacity: 0.25, ease: "none",
            scrollTrigger: { trigger: panels[i + 1], start: "top bottom", end: "top top", scrub: true } });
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
        <p className="eyebrow">(03) Selected work</p>
        <span className="work-count">{String(projects.length).padStart(2, "0")} projects</span>
      </div>
      {projects.map((p) => (
        <article className="panel" key={p.name}>
          <div className="panel-inner">
            <div className="panel-text">
              <span className="p-index p-fade">{p.index}</span>
              <h3 className="p-name">{p.name}</h3>
              <p className="p-tag p-fade">{p.tagline}</p>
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
      ))}
    </section>
  );
}
