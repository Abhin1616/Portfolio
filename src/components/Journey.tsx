import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { journey } from "../content";

export default function Journey() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!section.current || !track.current) return;
    const items = Array.from(track.current.querySelectorAll<HTMLElement>(".milestone"));
    const mm = gsap.matchMedia();

    if (reducedMotion) { items.forEach((m) => m.classList.add("is-active")); return () => mm.revert(); }

    // Wide screens: the section pins and the path scrolls sideways, lighting up each stop.
    mm.add("(min-width: 900px)", () => {
      const t = track.current!, ln = line.current!, dt = dot.current!;
      const last = items[items.length - 1];
      // Scroll far enough that the dot reaches the final stop, so "now" lights up too.
      const dist = () => Math.max(0, last.offsetLeft - window.innerWidth * 0.34 + 90);
      const trigger = ScrollTrigger.create({
        trigger: section.current, start: "top top", end: () => `+=${dist() * 1.15}`,
        pin: true, scrub: true, invalidateOnRefresh: true,
        onUpdate: (self) => {
          const x = self.progress * dist();
          const head = x + window.innerWidth * 0.34;
          gsap.set(t, { x: -x });
          gsap.set(dt, { x: head });
          gsap.set(ln, { clipPath: `inset(0 ${Math.max(0, t.scrollWidth - head)}px 0 0)` });
          items.forEach((m) => m.classList.toggle("is-active", m.offsetLeft < head - 40));
        },
      });
      return () => { trigger.kill(); gsap.set(t, { clearProps: "all" }); };
    });

    // Phones: a vertical path that draws itself.
    mm.add("(max-width: 899px)", () => {
      const ln = line.current!;
      // The vertical path starts at the first stop, below the heading.
      const top = items[0].offsetTop + 8;
      track.current!.style.setProperty("--line-top", top + "px");
      const tweens: gsap.core.Tween[] = [];
      tweens.push(gsap.fromTo(ln, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top",
        scrollTrigger: { trigger: track.current, start: "top 65%", end: "bottom 75%", scrub: true } }));
      items.forEach((m) => {
        const st = ScrollTrigger.create({ trigger: m, start: "top 72%", onEnter: () => m.classList.add("is-active"), onLeaveBack: () => m.classList.remove("is-active") });
        tweens.push(gsap.from(m.querySelector(".m-body")!, { opacity: 0, y: 36, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: m, start: "top 85%" } }));
        void st;
      });
      return () => { track.current?.style.removeProperty("--line-top"); items.forEach((m) => m.classList.remove("is-active")); };
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="journey" id="journey" ref={section}>
      <div className="jtrack" ref={track}>
        <div className="jintro">
          <p className="eyebrow">Education</p>
          <h2 className="jtitle">Where I<br /><em>studied.</em></h2>
          <span className="jhint">Scroll <b>→</b></span>
        </div>
        {journey.map((j, i) => (
          <article className="milestone" key={j.course}>
            <div className="m-body">
              <span className="m-index">0{i + 1}</span>
              <span className="m-years">{j.years}</span>
              <h3>{j.course}</h3>
              <p className="m-stream">{j.stream}</p>
              <p className="m-place">{j.place}</p>
            </div>
            <i className="m-node" />
          </article>
        ))}
        <div className="jline" ref={line} />
        <div className="jdot" ref={dot} />
      </div>
    </section>
  );
}
