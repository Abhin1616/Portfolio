import { skills } from "../content";

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const list = [...items, ...items];
  return (
    <div className={`marquee ${reverse ? "rev" : ""}`} aria-hidden="true">
      <div className="marquee-track">
        {list.map((s, i) => (<span key={i} className={i % 2 ? "outline" : ""}>{s}<i>✦</i></span>))}
      </div>
    </div>
  );
}

export default function Skills() {
  const a = skills.marquee.slice(0, 6), b = skills.marquee.slice(6);
  return (
    <section className="skills" id="skills">
      <p className="eyebrow">(04) Toolbox</p>
      <Row items={a} />
      <Row items={b} reverse />
      <ul className="sk-groups" aria-label="Skills">
        {skills.groups.map(([k, v]) => (<li key={k}><b>{k}</b><span>{v}</span></li>))}
      </ul>
    </section>
  );
}
