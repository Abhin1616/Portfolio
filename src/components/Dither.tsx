import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import { reducedMotion, webglAvailable } from "../lib/env";

// A 1-bit ordered-dither field (Bayer matrix). The pattern drifts on its own and bulges toward the pointer.
const vertex = /* glsl */ `
attribute vec2 position;
void main(){ gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uCell; uniform float uHot;
float bayer4(vec2 p){
  vec2 q = mod(p, 4.0);
  float x = q.x, y = q.y;
  // 4x4 Bayer matrix, evaluated without arrays for WebGL1
  float a = mod(x, 2.0), b = mod(y, 2.0);
  float hx = floor(x / 2.0), hy = floor(y / 2.0);
  float coarse = (hx == 0.0 ? (hy == 0.0 ? 0.0 : 3.0) : (hy == 0.0 ? 2.0 : 1.0));
  float fine   = (a  == 0.0 ? (b  == 0.0 ? 0.0 : 3.0) : (b  == 0.0 ? 2.0 : 1.0));
  return (fine * 4.0 + coarse + 0.5) / 16.0;
}
void main(){
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 p = (cell + 0.5) * uCell;
  vec2 uv = p / uRes;
  float asp = uRes.x / uRes.y;
  vec2 s = vec2(uv.x * asp, uv.y);
  float t = uTime * 0.35;
  float f = 0.5 + 0.25 * sin(s.x * 3.1 + t) + 0.2 * sin(s.y * 5.2 - t * 1.3 + s.x * 1.7) + 0.12 * sin((s.x + s.y) * 7.0 + t * 1.8);
  vec2 m = uMouse; m.x *= asp;
  float d = distance(s, m);
  float bump = exp(-d * d * 10.0);
  f += bump * 0.55 + 0.06 * sin(d * 22.0 - uTime * 3.0) * exp(-d * 2.2);
  // keep the top (headline) quiet, strongest toward the bottom
  float mask = smoothstep(0.95, 0.05, uv.y);
  f = min(f * mask * 0.9 + bump * 0.25, 0.8);
  float on = step(bayer4(cell), f);
  vec3 bg = vec3(0.043, 0.043, 0.047);
  vec3 dim = vec3(0.17, 0.165, 0.18);
  vec3 hot = vec3(1.0, 0.30, 0.18);
  vec3 col = mix(bg, dim, on);
  col = mix(col, hot, on * smoothstep(0.35, 0.7, bump) * uHot);
  gl_FragColor = vec4(col, 1.0);
}`;

export default function Dither() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !webglAvailable()) return;
    const renderer = new Renderer({ alpha: false, dpr: 1, antialias: false });
    const gl = renderer.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    el.appendChild(canvas);
    const program = new Program(gl, {
      vertex, fragment,
      uniforms: { uRes: { value: [1, 1] }, uTime: { value: 0 }, uMouse: { value: [0.72, 0.3] }, uCell: { value: 4 }, uHot: { value: 1 } },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const sec = el.parentElement!;
    const target = [0.72, 0.3], cur = [0.72, 0.3];
    let raf = 0, visible = false, t0 = performance.now();

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [w, h];
      program.uniforms.uCell.value = w < 700 ? 3 : 4;
    };
    const draw = (now: number) => {
      cur[0] += (target[0] - cur[0]) * 0.08; cur[1] += (target[1] - cur[1]) * 0.08;
      program.uniforms.uMouse.value = [cur[0], cur[1]];
      program.uniforms.uTime.value = reducedMotion ? 4 : (now - t0) / 1000;
      renderer.render({ scene: mesh });
    };
    const loop = (now: number) => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      target[0] = (e.clientX - r.left) / r.width; target[1] = 1 - (e.clientY - r.top) / r.height;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reducedMotion) raf = requestAnimationFrame(loop);
    });
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(el); io.observe(el); resize(); draw(performance.now());
    sec.addEventListener("pointermove", move);
    return () => {
      sec.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      canvas.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <div className="dither" ref={box} aria-hidden="true" />;
}
