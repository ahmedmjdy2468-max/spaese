import { $, onMotionChange, reduced } from './env.ts';
import { compile, uniforms } from './gl.ts';
import { addJob, onQuality, quality } from './ticker.ts';

const STAR_VERT = `#version 300 es
layout(location=0) in vec4 aStar;
layout(location=1) in vec2 aLook;
uniform vec2 uRes; uniform vec2 uShift; uniform float uScroll; uniform float uTime; uniform float uDpr;
out vec3 vColor; out float vBig;
void main(){
  float depth=aStar.z;
  vec2 p=aStar.xy+vec2(uShift.x,uShift.y+uScroll)*depth;
  p=fract(p)*1.06-.03;
  gl_Position=vec4(p*2.-1.,0.,1.);
  float twinkle=.72+.28*sin(uTime*(.6+aLook.x*1.7)+aLook.x*40.);
  gl_PointSize=aStar.w*uDpr*(aStar.w>3.?3.2:1.6);
  vBig=step(3.,aStar.w);
  vec3 c=mix(vec3(.80,.78,1.),vec3(1.,.86,.60),step(.78,aLook.y));
  c=mix(c,vec3(.78,.55,1.),step(aLook.y,.16));
  vColor=c*twinkle*(.35+depth*9.);
}`;

const STAR_FRAG = `#version 300 es
precision mediump float;
in vec3 vColor; in float vBig; out vec4 o;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float d=length(q);
  float core=smoothstep(1.,0.,d); core*=core;
  float rays=max(0.,1.-abs(q.x)*14.)*(1.-abs(q.y))+max(0.,1.-abs(q.y)*14.)*(1.-abs(q.x));
  float a=mix(core,pow(core,3.)*1.3+rays*.55*(1.-d),vBig);
  o=vec4(vColor*a,a*.9);
}`;

const SHOT_VERT = `#version 300 es
uniform vec2 uRes; uniform vec2 uHead; uniform vec2 uDir; uniform float uLen; uniform float uDpr;
out vec2 vUv;
void main(){
  vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
  vec2 n=vec2(-uDir.y,uDir.x);
  vec2 p=uHead-uDir*uLen*c.x+n*(c.y-.5)*5.*uDpr;
  vUv=c; gl_Position=vec4(p/uRes*2.-1.,0.,1.);
}`;

const SHOT_FRAG = `#version 300 es
precision mediump float;
in vec2 vUv; uniform float uAlpha; out vec4 o;
void main(){
  float across=1.-abs(vUv.y*2.-1.);
  float a=pow(1.-vUv.x,2.2)*across*across*uAlpha;
  o=vec4(mix(vec3(.72,.45,1.),vec3(1.,.95,.82),pow(1.-vUv.x,3.))*a,a);
}`;

interface Shot {
  x: number;
  y: number;
  dx: number;
  dy: number;
  born: number;
  life: number;
  speed: number;
}

/** Fixed seed: the sky keeps the same constellations between visits. */
const random = (() => {
  let s = 20270101;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
})();

export const startStarfield = (): void => {
  const canvas = $<HTMLCanvasElement>('#stars');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return;

  const count = Math.round(Math.min(900, 260 + (window.innerWidth * window.innerHeight) / 2600));
  const data = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const r = random();
    const layer = r < 0.62 ? 0 : r < 0.93 ? 1 : 2;
    const size = [1.3, 2.1, 4.2][layer] as number;
    const depth = [0.02, 0.045, 0.09][layer] as number;
    data.set([random(), random(), depth, size * (0.8 + random() * 0.5), random(), random()], i * 6);
  }

  let draw = (_now: number): void => undefined;
  let dpr = 1;

  const setup = (): void => {
    const stars = compile(gl, STAR_VERT, STAR_FRAG);
    const shots = compile(gl, SHOT_VERT, SHOT_FRAG);
    const u = uniforms(gl, stars, ['uRes', 'uShift', 'uScroll', 'uTime', 'uDpr'] as const);
    const s = uniforms(gl, shots, ['uRes', 'uHead', 'uDir', 'uLen', 'uDpr', 'uAlpha'] as const);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
    const empty = gl.createVertexArray();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    draw = (now) => {
      const { width: w, height: h } = canvas;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(stars);
      gl.bindVertexArray(vao);
      gl.uniform2f(u.uRes, w, h);
      gl.uniform2f(u.uShift, shift.x, shift.y);
      gl.uniform1f(u.uScroll, window.scrollY / window.innerHeight);
      gl.uniform1f(u.uTime, reduced() ? 0 : now / 1000);
      gl.uniform1f(u.uDpr, dpr);
      gl.drawArrays(gl.POINTS, 0, count);
      if (!shot) return;
      const age = (now - shot.born) / shot.life;
      if (age >= 1) {
        shot = null;
        return;
      }
      const run = shot.speed * (now - shot.born) * dpr;
      gl.useProgram(shots);
      gl.bindVertexArray(empty);
      gl.uniform2f(s.uRes, w, h);
      gl.uniform2f(s.uHead, shot.x * w + shot.dx * run, shot.y * h + shot.dy * run);
      gl.uniform2f(s.uDir, shot.dx, shot.dy);
      gl.uniform1f(s.uLen, Math.min(run, 230 * dpr));
      gl.uniform1f(s.uDpr, dpr);
      gl.uniform1f(s.uAlpha, Math.sin(Math.PI * Math.min(1, age * 1.1)) * 0.95);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  };

  const shift = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  let shot: Shot | null = null;
  let nextShot = performance.now() + 2600;

  const resize = (): void => {
    dpr = Math.min(window.devicePixelRatio || 1, quality() === 0 ? 1.5 : 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    draw(performance.now());
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'pointermove',
    (e) => {
      aim.x = (0.5 - e.clientX / window.innerWidth) * 0.9;
      aim.y = (e.clientY / window.innerHeight - 0.5) * 0.9;
    },
    { passive: true },
  );
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    draw = () => undefined;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    setup();
    resize();
  });

  setup();
  resize();
  onQuality(resize);

  let stop: (() => void) | null = null;
  let skip = false;
  const run = (now: number, dt: number): void => {
    const ease = 1 - Math.exp(-dt / 260);
    shift.x += (aim.x - shift.x) * ease;
    shift.y += (aim.y - shift.y) * ease;
    if (!shot && now > nextShot) {
      const left = Math.random() < 0.5;
      const angle = (left ? -0.38 : Math.PI + 0.38) + (Math.random() - 0.5) * 0.3;
      shot = {
        x: left ? 0.05 + Math.random() * 0.45 : 0.5 + Math.random() * 0.45,
        y: 0.68 + Math.random() * 0.3,
        dx: Math.cos(angle),
        dy: Math.sin(angle),
        born: now,
        life: 900 + Math.random() * 500,
        speed: 0.75 + Math.random() * 0.35,
      };
      nextShot = now + 5000 + Math.random() * 6000;
    }
    skip = quality() === 2 && !skip;
    if (!skip) draw(now);
  };
  const sync = (): void => {
    stop?.();
    stop = null;
    if (reduced()) {
      shot = null;
      draw(0);
    } else stop = addJob(run);
  };
  onMotionChange(sync);
  sync();
};
