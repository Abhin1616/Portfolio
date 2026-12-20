import { Renderer, Program, Mesh, Triangle, Texture, Flowmap, Vec2 } from "ogl";

const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0, 1); }`;

// Distorts a texture where the mouse has recently moved and splits the colour channels along the motion.
const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform sampler2D tFlow;
uniform vec2 uRes; uniform vec2 uImg; uniform float uCover;
uniform float uStrength; uniform float uShift; uniform float uTime; uniform float uSplit; uniform float uFade; uniform vec3 uBg; uniform vec2 uMouse; uniform float uDots;
varying vec2 vUv;
vec2 coverUv(vec2 uv){
  if (uCover < 0.5) return uv;
  float rs = uRes.x / uRes.y; float ri = uImg.x / uImg.y;
  vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}
void main(){
  vec3 flow = texture2D(tFlow, vUv).rgb;
  vec2 uv = coverUv(vUv);
  uv.y += uShift;
  uv.x += sin(vUv.y * 6.0 + uTime) * 0.0006;
  vec2 d = flow.xy * uStrength;
  float r = texture2D(tMap, uv - d * 1.00 - vec2(uSplit, 0.0)).r;
  float g = texture2D(tMap, uv - d * 1.25).g;
  float b = texture2D(tMap, uv - d * 1.50 + vec2(uSplit, 0.0)).b;
  vec3 col = vec3(r, g, b);
  if (uDots > 0.5) {
    // Dot grid on the empty background, brighter around the pointer.
    vec2 p = vUv * uRes;
    float dotv = smoothstep(0.075, 0.045, length(fract(p / 34.0) - 0.5));
    float spot = smoothstep(260.0, 0.0, distance(p, uMouse * uRes));
    float lum = max(col.r, max(col.g, col.b));
    float bgmask = 1.0 - smoothstep(0.08, 0.25, lum);
    col += vec3(0.93, 0.91, 0.88) * dotv * (0.09 + 0.6 * spot) * bgmask;
  }
  gl_FragColor = vec4(mix(uBg, col, uFade), 1.0);
}`;

export interface FlowOptions {
  parent: HTMLElement;
  source: HTMLCanvasElement | HTMLImageElement;
  cover?: boolean;
  strength?: number;
  bg?: [number, number, number];
  dots?: boolean;
  // Called when the element size changes so a text canvas can be redrawn at the new size.
  onResize?: (w: number, h: number) => void;
}

export function createFlow(opts: FlowOptions) {
  const { parent, source, cover = false, strength = 0.12, bg = [0.043, 0.043, 0.047], onResize } = opts;
  const renderer = new Renderer({ alpha: false, dpr: Math.min(window.devicePixelRatio || 1, 1.5), antialias: false });
  const gl = renderer.gl;
  gl.clearColor(bg[0], bg[1], bg[2], 1);
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  parent.appendChild(canvas);

  const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
  const flowmap = new Flowmap(gl, { falloff: 0.28, dissipation: 0.96, alpha: 0.5 });
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    vertex,
    fragment,
    uniforms: {
      tMap: { value: texture },
      tFlow: flowmap.uniform,
      uRes: { value: new Vec2(1, 1) },
      uImg: { value: new Vec2(1, 1) },
      uCover: { value: cover ? 1 : 0 },
      uStrength: { value: strength },
      uShift: { value: 0 },
      uTime: { value: 0 },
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
    const w = (source as HTMLImageElement).naturalWidth || (source as HTMLCanvasElement).width;
    const h = (source as HTMLImageElement).naturalHeight || (source as HTMLCanvasElement).height;
    program.uniforms.uImg.value.set(w, h);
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
    redraw() { setSource(); start(); },
    uniforms: program.uniforms,
    kick: start,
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
