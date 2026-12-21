import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { journey } from "../content";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t);
const REST = 0.07; // share of the scroll where the dot rests on each stop

// Maps scroll progress to "dot progress": it travels between stops and rests a little on each one.
function shape(scroll: number, targets: number[]) {
  const stops = targets.length - 1;
  const moveBudget = 1 - REST * stops;
  const total = targets[targets.length - 1] - targets[0] || 1;
  let at = 0;
  for (let k = 0; k < stops; k++) {
    const from = targets[k], to = targets[k + 1];
    const len = (moveBudget * (to - from)) / total;
    if (scroll <= at + len) return from + (to - from) * soft(len ? (scroll - at) / len : 1);
    at += len;
    if (scroll <= at + REST) return to;
    at += REST;
  }
  return targets[targets.length - 1];
}

export default function Journey() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const headEl = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!section.current || !track.current) return;
    const t = track.current;
    const items = Array.from(t.querySelectorAll<HTMLElement>(".milestone"));
    const nodes = items.map((m) => m.querySelector<HTMLElement>(".m-node")!);
    const mm = gsap.matchMedia();

    if (reducedMotion) { items.forEach((m) => m.classList.add("is-active")); return () => mm.revert(); }

    // Wide screens: the section pins and the path scrolls sideways. It ends with the last stop centred.
    mm.add("(min-width: 900px)", () => {
      const ln = line.current!, dt = dot.current!;
      let centres: number[] = [], last = 0, targets: number[] = [0];
      const measure = () => {
        // x of each node's centre inside the track
        centres = nodes.map((n, i) => items[i].offsetLeft + n.offsetLeft + n.offsetWidth / 2);
        last = centres[centres.length - 1];
        t.style.setProperty("--line-end", last + "px");
        // progress value (0..1) at which the glowing dot sits exactly on each stop
        const W = window.innerWidth, d = Math.max(0, last - W / 2);
        targets = [0, ...centres.map((c) => clamp((c - 0.12 * W) / (d + 0.38 * W), 0, 1))];
        targets[targets.length - 1] = 1;
      };
      const dist = () => Math.max(0, last - window.innerWidth / 2);
      measure();
      const trigger = ScrollTrigger.create({
        trigger: section.current, start: "top top", end: () => `+=${dist() * 1.15}`,
        pin: true, scrub: true, invalidateOnRefresh: true,
        onRefresh: measure,
        onUpdate: (self) => {
          const W = window.innerWidth, p = shape(self.progress, targets), x = p * dist();
          // the glowing dot travels from the left side of the screen to the centre, so it lands on the last stop
          const head = x + (0.12 + 0.38 * p) * W;
          headEl.current?.classList.toggle("is-moving", p > 0.03);
          gsap.set(t, { x: -x });
          gsap.set(dt, { x: Math.min(head, last) });
          gsap.set(ln, { clipPath: `inset(0 ${Math.max(0, last - head)}px 0 0)` });
          items.forEach((m, i) => m.classList.toggle("is-active", centres[i] <= head + 2));
        },
      });
      return () => { trigger.kill(); gsap.set(t, { clearProps: "all" }); t.style.removeProperty("--line-end"); };
    });

    // Phones: a vertical path that draws itself.
    mm.add("(max-width: 899px)", () => {
      const ln = line.current!;
      const place = () => {
        const first = items[0].offsetTop + nodes[0].offsetTop + 7;
        const lastY = items[items.length - 1].offsetTop + nodes[nodes.length - 1].offsetTop + 7;
        t.style.setProperty("--line-top", first + "px");
        t.style.setProperty("--line-h", lastY - first + "px");
      };
      place();
      const kills: Array<() => void> = [];
      const tw = gsap.fromTo(ln, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top",
        scrollTrigger: { trigger: t, start: "top 65%", end: "bottom 75%", scrub: true, invalidateOnRefresh: true, onRefresh: place } });
      kills.push(() => tw.scrollTrigger?.kill(), () => tw.kill());
      items.forEach((m) => {
        const st = ScrollTrigger.create({ trigger: m, start: "top 72%", onEnter: () => m.classList.add("is-active"), onLeaveBack: () => m.classList.remove("is-active") });
        const tb = gsap.from(m.querySelector(".m-body")!, { opacity: 0, y: 36, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: m, start: "top 85%" } });
        kills.push(() => st.kill(), () => tb.scrollTrigger?.kill(), () => tb.kill());
      });
      return () => { kills.forEach((k) => k()); items.forEach((m) => m.classList.remove("is-active")); t.style.removeProperty("--line-top"); t.style.removeProperty("--line-h"); };
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="journey" id="journey" ref={section}>
      <header className="jhead" ref={headEl}>
        <p className="eyebrow">Journey</p>
        <h2 className="jtitle">My <em>journey.</em></h2>
        <span className="jhint">Keep scrolling <b>→</b></span>
      </header>
      <div className="jfade" aria-hidden="true" />
      <div className="jtrack" ref={track}>
        <div className="jlead" aria-hidden="true" />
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
