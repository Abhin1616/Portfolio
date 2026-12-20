import { useCallback, useEffect, useState } from "react";
import { initScroll, ScrollTrigger } from "./lib/scroll";
import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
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
  const done = useCallback(() => setReady(true), []);
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    window.addEventListener("load", () => ScrollTrigger.refresh());
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <Preloader onDone={done} />
      <Cursor />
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
