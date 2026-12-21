import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { journey } from "../content";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t);

const REST = 0.07;      // rest on middle stops (Diploma)
const LEAD_REST = 0.1;  // pause at the start (Higher Secondary)
const END_REST = 0.1;   // pause at the end (B.Tech) before unpinning

function shape(scroll: number, targets: number[]) {
  if (scroll <= LEAD_REST) return targets[0];
  if (scroll >= 1 - END_REST) return targets[targets.length - 1];

  // Remap the remaining middle scroll range to 0..1
  scroll = (scroll - LEAD_REST) / (1 - LEAD_REST - END_REST);

  const stops = targets.length - 1;
  const moveBudget = 1 - REST * (stops - 1); // last stop already has END_REST
  const total = targets[targets.length - 1] - targets[0] || 1;
  let at = 0;

  for (let k = 0; k < stops; k++) {
    const from = targets[k], to = targets[k + 1];
    const len = (moveBudget * (to - from)) / total;
    if (scroll <= at + len) return from + (to - from) * soft(len ? (scroll - at) / len : 1);
    at += len;
    if (k < stops - 1) {
      if (scroll <= at + REST) return to;
      at += REST;
    }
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

    if (reducedMotion) {
      items.forEach((m) => m.classList.add("is-active"));
      return () => mm.revert();
    }

    // Wide screens: starts with stop 0 left-aligned under the heading, centres middle stops and the last stop.
    mm.add("(min-width: 900px)", () => {
      const ln = line.current!, dt = dot.current!;
      let centres: number[] = [], first = 0, last = 0, targets: number[] = [0];
      let startX = 0, endX = 0, d = 0;

      const measure = () => {
        const W = window.innerWidth;
        // Matches the left edge of "My journey." (falls back to 6vw if needed)
        const leftPad = headEl.current
          ? headEl.current.getBoundingClientRect().left
          : 0.06 * W;

        // x of each node's centre inside the track
        centres = nodes.map((n, i) => items[i].offsetLeft + n.offsetLeft + n.offsetWidth / 2);
        first = centres[0];
        last = centres[centres.length - 1];
        const span = Math.max(1, last - first);

        t.style.setProperty("--line-end", last + "px");

        // Start: left edge of card 0 (Higher Secondary) sits right under "My journey."
        startX = items[0].offsetLeft - leftPad;
        // End: last node (B.Tech) finishes dead-center on screen
        endX = last - W / 2;
        d = Math.max(0, endX - startX);

        // Normalized stop positions along the line (0..1)
        targets = centres.map((c) => clamp((c - first) / span, 0, 1));
        targets[targets.length - 1] = 1;
      };

      const applyState = (p: number) => {
        const W = window.innerWidth;
        const head = first + p * (last - first);

        // Screen X where the dot starts (on Higher Secondary)
        const startScreenX = first - startX;
        // Ramp smoothly from startScreenX to W/2 (center) by the time it reaches Diploma (targets[1])
        const tCenter = clamp(p / (targets[1] || 1), 0, 1);
        const dotScreenX = startScreenX + (W / 2 - startScreenX) * soft(tCenter);

        // Shift the track so the dot sits exactly at dotScreenX
        const x = head - dotScreenX;

        headEl.current?.classList.toggle("is-moving", p > 0.03);
        gsap.set(t, { x: -x });
        gsap.set(dt, { x: Math.min(head, last) });
        gsap.set(ln, { clipPath: `inset(0 ${Math.max(0, last - head)}px 0 0)` });
        items.forEach((m, i) => m.classList.toggle("is-active", centres[i] <= head + 2));
      };

      measure();
      applyState(0); // ensure stop 0 is immediately positioned and active before the first scroll tick

      const trigger = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: () => `+=${d * 1.35}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onRefresh: () => {
          measure();
          applyState(shape(0, targets));
        },
        onUpdate: (self) => {
          applyState(shape(self.progress, targets));
        },
      });

      return () => {
        trigger.kill();
        gsap.set(t, { clearProps: "all" });
        t.style.removeProperty("--line-end");
      };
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
      const tw = gsap.fromTo(
        ln,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top",
          scrollTrigger: {
            trigger: t,
            start: "top 65%",
            end: "bottom 75%",
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: place,
          },
        }
      );
      kills.push(() => tw.scrollTrigger?.kill(), () => tw.kill());
      items.forEach((m) => {
        const st = ScrollTrigger.create({
          trigger: m,
          start: "top 72%",
          onEnter: () => m.classList.add("is-active"),
          onLeaveBack: () => m.classList.remove("is-active"),
        });
        const tb = gsap.from(m.querySelector(".m-body")!, {
          opacity: 0,
          y: 36,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: m, start: "top 85%" },
        });
        kills.push(() => st.kill(), () => tb.scrollTrigger?.kill(), () => tb.kill());
      });
      return () => {
        kills.forEach((k) => k());
        items.forEach((m) => m.classList.remove("is-active"));
        t.style.removeProperty("--line-top");
        t.style.removeProperty("--line-h");
      };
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
