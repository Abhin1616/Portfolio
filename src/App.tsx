import { useEffect, useState } from "react";
import { initScroll, ScrollTrigger } from "./lib/scroll";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Journey from "./components/Journey";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Contact from "./components/Contact";

initScroll();

export default function App() {
  const [ready, setReady] = useState(false);
  // Ready as soon as the fonts are in (or after 1.5s at most). There is no fake loading screen.
  useEffect(() => {
    let on = true;
    const go = () => on && setReady(true);
    document.fonts.ready.then(() => setTimeout(go, 80));
    const cap = setTimeout(go, 1500);
    return () => { on = false; clearTimeout(cap); };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    window.addEventListener("load", () => ScrollTrigger.refresh());
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <Nav />
      <main>
        <Hero ready={ready} />
        <About />
        <Journey />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
