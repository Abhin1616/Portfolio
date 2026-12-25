import { Renderer, Program, Mesh, Triangle, Texture, Vec2 } from "ogl";

const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0, 1); }`;

// The photo is drawn as a grid of cream dots (bigger dot = brighter area). A soft trail follows the pointer;
// where the trail is strong the grid gets much finer, so the face comes into focus. The photo itself is never shown.
const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform sampler2D tTrail;
uniform vec2 uRes; uniform float uCell; uniform float uFine; uniform vec4 uTone; uniform float uIntro; uniform vec3 uInk;
varying vec2 vUv;

float lumaAt(vec2 uv) {
  vec4 s = texture2D(tMap, uv);
  float l = dot(s.rgb, vec3(0.299, 0.587, 0.114));
  // The shirt pattern is busy and turns into noise as dots, so flatten it towards the bottom.
  l = mix(l, 0.38, smoothstep(0.47, 0.33, uv.y) * 0.8);
  return l * s.a;
}

// One dot grid. floorR is the smallest dot size inside the silhouette (so dark hair keeps an outline),
// contrast stretches the tones.
float layer(vec2 px, float cellPx, float floorR, float contrast, float swell, float intro) {
  vec2 cell = floor(px / cellPx);
  vec2 cc = (cell + 0.5) * cellPx;
  vec2 cuv = cc / uRes;
  float e = 0.3 * cellPx / uRes.y;
  float cover = (texture2D(tMap, cuv).a + texture2D(tMap, cuv + vec2(e, e)).a + texture2D(tMap, cuv - vec2(e, e)).a
               + texture2D(tMap, cuv + vec2(e, -e)).a + texture2D(tMap, cuv - vec2(e, -e)).a) * 0.2;
  float l = (lumaAt(cuv) + lumaAt(cuv + vec2(e, e)) + lumaAt(cuv - vec2(e, e))
           + lumaAt(cuv + vec2(e, -e)) + lumaAt(cuv - vec2(e, -e))) * 0.2;
  l = clamp((l / max(cover, 0.001) - 0.16) * contrast, 0.0, 1.0);
  float fadeBottom = smoothstep(0.0, 0.24, cuv.y);
  // Entrance: dots grow in from the top of the head downwards.
  float grow = clamp(intro * 1.6 - (1.0 - cuv.y) * 0.6, 0.0, 1.0);
  float r = 0.46 * cellPx * (floorR + (1.0 - floorR) * pow(l, 0.85)) * swell * smoothstep(0.35, 0.7, cover) * fadeBottom * grow;
  return smoothstep(r + 0.6, r - 0.6, length(px - cc)) * step(0.45, r);
}

void main(){
  vec2 px = vUv * uRes;
  float m = max(texture2D(tTrail, vUv).a - 0.06, 0.0) / 0.94;
  float focus = smoothstep(0.25, 0.75, m);
  // The coarse dots swell a little just before they give way to the fine grid.
  float coarse = layer(px, uCell, uTone.x, uTone.y, 1.0 + 0.35 * smoothstep(0.05, 0.4, m), uIntro) * (1.0 - focus);
  float fine = focus > 0.01 ? layer(px, uFine, uTone.z, uTone.w, 1.0, uIntro) * focus : 0.0;
  float a = clamp(coarse + fine, 0.0, 1.0);
  gl_FragColor = vec4(uInk * a, a);
}`;

export interface HalftoneOptions {
  parent: HTMLElement;     // element that receives pointer events
  host: HTMLElement;       // element the canvas is placed in
  src: string;
  // "pointer" follows the mouse, "auto" roams by itself (touch screens), "still" never reveals (reduced motion).
  mode: "pointer" | "auto" | "still";
}

export function createHalftone({ parent, host, src, mode }: HalftoneOptions) {
  const renderer = new Renderer({ alpha: true, premultipliedAlpha: true, antialias: false, dpr: Math.min(window.devicePixelRatio || 1, 3) });
  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(canvas);

  // The trail is a small 2D canvas that fades a little every frame; the pointer paints soft blobs into it.
  const trail = document.createElement("canvas");
  const tctx = trail.getContext("2d")!;
  const trailTex = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR, image: trail });
  const photoTex = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });

  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    vertex, fragment, transparent: false,
    uniforms: {
      tMap: { value: photoTex },
      tTrail: { value: trailTex },
      uRes: { value: new Vec2(1, 1) },
      uCell: { value: 8 },
      uFine: { value: 4 },
      uTone: { value: [0.24, 2.0, 0.1, 2.3] },
      uIntro: { value: 0 },
      uInk: { value: [0.925, 0.914, 0.886] },
    },
  });
  const mesh = new Mesh(gl, { geometry, program });

  const img = new Image();
  img.decoding = "async";
  img.onload = () => { photoTex.image = img; photoTex.needsUpdate = true; start(); };
  img.src = src;

  let w = 0, h = 0, blobRadius = 0.1;
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    const dpr = renderer.dpr;
    program.uniforms.uRes.value.set(w * dpr, h * dpr);
    // Small portraits (phones) get finer dots and a bit more contrast, otherwise there are too few dots to read as a face.
    const small = h < 520;
    const cell = Math.max(2.2, Math.min(10, h / (small ? 125 : 105)));
    program.uniforms.uCell.value = Math.max(cell * dpr, 4.5);
    // Inside the spotlight the grid is much finer than outside it (more so on phones, where the difference is easy to miss).
    program.uniforms.uFine.value = small ? Math.max(1.3 * dpr, 3) : Math.max(1.4, cell * 0.42) * dpr;
    program.uniforms.uTone.value = small ? [0.16, 2.3, 0.04, 2.9] : [0.24, 2.0, 0.1, 2.3];
    blobRadius = small ? 0.17 : 0.1;
    trail.width = 256; trail.height = Math.max(32, Math.round(256 * h / w));
  };

  let px = -1, py = -1, last = 0, lastX = 0, lastY = 0, active = 0, running = false, raf = 0, visible = true;
  const move = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height;
    active = 0; start();
  };
  const leave = () => { px = -1; py = -1; };

  const blob = (x: number, y: number, rad: number, a: number) => {
    const g = tctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    tctx.fillStyle = g;
    tctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };

  const frame = (t: number) => {
    raf = 0;
    if (!visible) { running = false; return; }
    // Fade the old trail, then add the pointer (or the automatic path on touch screens).
    tctx.globalCompositeOperation = "destination-out";
    tctx.fillStyle = "rgba(0,0,0,0.04)"; // about the same fade as the name ripple
    tctx.fillRect(0, 0, trail.width, trail.height);
    tctx.globalCompositeOperation = "source-over";
    let x = px, y = py;
    if (mode === "auto") {
      const s = t * 0.00035;
      x = 0.5 + 0.28 * Math.sin(s * 1.3) + 0.1 * Math.sin(s * 3.1);
      y = 0.4 + 0.3 * Math.sin(s * 0.9 + 1.2) + 0.08 * Math.cos(s * 2.3);
    }
    if (mode !== "still" && x >= 0 && y >= 0) {
      // Interpolate from the last point so fast moves leave a continuous line instead of dots.
      const cx = x * trail.width, cy = y * trail.height;
      const lx = last ? lastX : cx, ly = last ? lastY : cy;
      const steps = Math.min(12, Math.max(1, Math.ceil(Math.hypot(cx - lx, cy - ly) / 6)));
      for (let i = 1; i <= steps; i++) blob(lx + ((cx - lx) * i) / steps, ly + ((cy - ly) * i) / steps, trail.width * blobRadius, 0.5);
      lastX = cx; lastY = cy; last = 1;
    } else last = 0;
    trailTex.needsUpdate = true;
    renderer.render({ scene: mesh });
    active++;
    // Pointer mode stops drawing once the trail has faded; the next move restarts it.
    if (mode === "pointer" && active > 170 && program.uniforms.uIntro.value >= 1) { running = false; return; }
    if (mode === "still" && program.uniforms.uIntro.value >= 1 && active > 3) { running = false; return; }
    raf = requestAnimationFrame(frame);
  };
  function start() { if (!running && visible) { running = true; raf = requestAnimationFrame(frame); } }

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });
  io.observe(host);
  const ro = new ResizeObserver(() => { resize(); start(); });
  ro.observe(host);
  if (mode === "pointer") {
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", leave);
  }
  resize();

  return {
    uniforms: program.uniforms,
    kick: () => { active = 0; start(); },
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
