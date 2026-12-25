import { Renderer, Program, Mesh, Triangle, Texture, Flowmap, Vec2 } from "ogl";

const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0, 1); }`;

// Near the pointer the solid text turns into halftone dots (the same look as the portrait), then fills back in.
const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform sampler2D tFlow;
uniform vec2 uRes;
uniform float uTime; uniform vec4 uCalm; uniform sampler2D tPortrait; uniform float uSplit; uniform float uFade; uniform vec3 uBg; uniform vec2 uMouse; uniform float uDots;
varying vec2 vUv;

vec3 srcAt(vec2 uv) { return texture2D(tMap, uv).rgb; }

void main(){
  vec3 flow = texture2D(tFlow, vUv).rgb;
  // A very small drag: the text leans a few pixels in the direction the pointer just moved.
  vec2 base = vUv - flow.xy * 0.008;
  vec2 uv = base;
  uv.x += sin(vUv.y * 6.0 + uTime) * 0.0006;
  // uSplit separates the colour channels briefly on entry only.
  vec3 solid = vec3(
    texture2D(tMap, uv - vec2(uSplit, 0.0)).r,
    texture2D(tMap, uv).g,
    texture2D(tMap, uv + vec2(uSplit, 0.0)).b);

  // How strongly the pointer has recently passed this spot (the flow map's blue channel).
  float m = smoothstep(0.03, 0.4, flow.b);
  vec3 col = solid;
  if (m > 0.01) {
    vec2 px = base * uRes;
    float cellPx = clamp(uRes.y * 0.0105, 5.0, 18.0);
    vec2 cc = (floor(px / cellPx) + 0.5) * cellPx;
    vec2 cuv = cc / uRes;
    vec2 e = vec2(0.3 * cellPx) / uRes;
    vec3 c0 = srcAt(cuv);
    vec3 avg = (c0 + srcAt(cuv + e) + srcAt(cuv - e) + srcAt(cuv + vec2(e.x, -e.y)) + srcAt(cuv - vec2(e.x, -e.y))) * 0.2;
    float cover = smoothstep(0.06, 0.8, max(avg.r, max(avg.g, avg.b)));
    // The dots shrink a little as the effect grows and fade in over the solid text.
    float r = cellPx * mix(0.6, 0.4, m) * pow(cover, 0.6);
    float dotA = smoothstep(r + 0.8, r - 0.8, length(px - cc)) * step(0.5, r);
    // Edge cells are partly background, so divide the coverage back out to keep the letter colour.
    vec3 ink = min(avg / max(cover, 0.001), vec3(1.0));
    vec3 dots = mix(uBg, ink, dotA);
    col = mix(solid, dots, smoothstep(0.02, 0.55, m));
  }
  if (uDots > 0.5) {
    // Dot grid on the empty background, brighter around the pointer.
    vec2 p = vUv * uRes;
    float dotv = smoothstep(0.075, 0.045, length(fract(p / 34.0) - 0.5));
    float spot = smoothstep(260.0, 0.0, distance(p, uMouse * uRes));
    // The portrait sits on top of this grid. Its box keeps the grid from lighting up, and around the figure
    // itself (the photo's silhouette plus a soft halo) the grid is removed so no dots show through the portrait.
    float d = max(max(uCalm.x - p.x, p.x - uCalm.z), max(uCalm.y - p.y, p.y - uCalm.w));
    float box = smoothstep(80.0, -40.0, d);
    spot *= 1.0 - box;
    float halo = 0.0;
    if (box > 0.0) {
      vec2 q = (p - uCalm.xy) / max(uCalm.zw - uCalm.xy, vec2(1.0));
      halo = texture2D(tPortrait, q).a;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7853982;
        vec2 dir = vec2(cos(a), sin(a));
        halo = max(halo, 0.85 * texture2D(tPortrait, q + dir * 0.035).a);
        halo = max(halo, 0.5 * texture2D(tPortrait, q + dir * 0.08).a);
      }
    }
    float calm = max(smoothstep(0.0, 0.5, halo), 0.0);
    float lum = max(col.r, max(col.g, col.b));
    float bgmask = 1.0 - smoothstep(0.08, 0.25, lum);
    col += vec3(0.93, 0.91, 0.88) * dotv * (0.09 * (1.0 - 0.72 * calm) + 0.6 * spot) * bgmask;
  }
  gl_FragColor = vec4(mix(uBg, col, uFade), 1.0);
}`;

export interface FlowOptions {
  parent: HTMLElement;
  source: HTMLCanvasElement;
  bg?: [number, number, number];
  dots?: boolean;
  // Called when the element size changes so a text canvas can be redrawn at the new size.
  onResize?: (w: number, h: number) => void;
}

export function createFlow(opts: FlowOptions) {
  const { parent, source, bg = [0.043, 0.043, 0.047], onResize } = opts;
  const renderer = new Renderer({ alpha: false, dpr: Math.min(window.devicePixelRatio || 1, 1.5), antialias: false });
  const gl = renderer.gl;
  gl.clearColor(bg[0], bg[1], bg[2], 1);
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  parent.appendChild(canvas);

  const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
  // Alpha of the portrait cutout, used to keep the background dots out from behind the figure.
  const portraitTex = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
  const flowmap = new Flowmap(gl, { falloff: 0.2, dissipation: 0.965, alpha: 0.4 });
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    vertex,
    fragment,
    uniforms: {
      tMap: { value: texture },
      tFlow: flowmap.uniform,
      tPortrait: { value: portraitTex },
      uRes: { value: new Vec2(1, 1) },
      uTime: { value: 0 },
      uCalm: { value: [-1e4, -1e4, -1e4, -1e4] },
      uSplit: { value: 0 },
      uFade: { value: 1 },
      uBg: { value: bg },
      uMouse: { value: new Vec2(-10, -10) },
      uDots: { value: opts.dots ? 1 : 0 },
    },
  });
  const mesh = new Mesh(gl, { geometry, program });

  const setSource = () => {
    texture.image = source;
    texture.needsUpdate = true;
  };

  const resize = () => {
    const w = parent.clientWidth, h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    flowmap.aspect = w / h;
    program.uniforms.uRes.value.set(w, h);
    onResize?.(w, h);
    setSource();
  };

  const mouse = new Vec2(-1), last = new Vec2(), velocity = new Vec2() as Vec2 & { needsUpdate?: boolean };
  let lastTime = 0, running = false, raf = 0, visible = true;

  const move = (e: PointerEvent) => {
    const rect = parent.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    mouse.set(x / rect.width, 1 - y / rect.height);
    program.uniforms.uMouse.value.set(mouse.x, mouse.y);
    if (!lastTime) { lastTime = performance.now(); last.set(x, y); }
    const dx = x - last.x, dy = y - last.y;
    last.set(x, y);
    const now = performance.now();
    const dt = Math.max(10.4, now - lastTime);
    lastTime = now;
    velocity.x = dx / dt; velocity.y = -dy / dt;
    velocity.needsUpdate = true;
    start();
  };
  const leave = () => { lastTime = 0; mouse.set(-1); program.uniforms.uMouse.value.set(-10, -10); start(); };

  let idleFrames = 0;
  const frame = (t: number) => {
    raf = 0;
    if (!visible) { running = false; return; }
    if (!velocity.needsUpdate) { mouse.set(-1); velocity.set(0, 0); idleFrames++; } else idleFrames = 0;
    velocity.needsUpdate = false;
    flowmap.mouse.copy(mouse);
    flowmap.velocity.lerp(velocity, velocity.len() ? 0.15 : 0.1);
    flowmap.update();
    program.uniforms.uTime.value = t * 0.001;
    renderer.render({ scene: mesh });
    // Stop drawing once the ripple has faded; the next mouse move restarts the loop.
    if (idleFrames > 140) { running = false; return; }
    raf = requestAnimationFrame(frame);
  };
  function start() { if (!running && visible) { running = true; raf = requestAnimationFrame(frame); } }

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });
  io.observe(parent);
  const ro = new ResizeObserver(() => { resize(); start(); });
  ro.observe(parent);
  parent.addEventListener("pointermove", move);
  parent.addEventListener("pointerleave", leave);
  resize();
  start();

  return {
    uniforms: program.uniforms,
    kick: start,
    setPortrait(img: HTMLImageElement) { portraitTex.image = img; portraitTex.needsUpdate = true; start(); },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
