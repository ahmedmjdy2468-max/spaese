import { count, DAYS, fmt, MINUTES, rich, trim } from '../../render/text.ts';
import { $, $$, clamp, onMotionChange, reduced } from '../env.ts';
import { compile, FULLSCREEN, uniforms } from '../gl.ts';
import { addJob } from '../ticker.ts';

/**
 * Lengths are in units of the Schwarzschild radius. Light follows the exact null geodesics of a
 * non-rotating hole, written as the acceleration -1.5 h^2 x / r^5 with h the angular momentum.
 */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uShift; uniform float uTilt; uniform float uTurn; uniform float uDist; uniform float uTime;
uniform vec3 uOn; uniform sampler2D uSky; uniform float uReady;
out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float gas(float r,float phi,float t){
  float turn=phi+t*2.1*pow(3./r,1.5);
  vec2 q=vec2(cos(turn),sin(turn))*(2.2+r*.55);
  float n=noise(vec2(r*5.5,0.)+q*1.1)*.5+noise(vec2(r*13.,7.)+q*2.3)*.3+noise(vec2(r*29.,3.)+q*4.1)*.2;
  return n;
}
vec4 disc(vec3 p,vec3 v){
  float r=length(p.xz);
  if(r<3.||r>10.5) return vec4(0);
  float phi=atan(p.z,p.x);
  float a=fract(uTime*.05),b=fract(a+.5),k=abs(a*2.-1.);
  float n=mix(gas(r,phi,a*20.),gas(r,phi+2.,b*20.),k);
  float heat=pow(3./r,.75)*pow(max(1.-sqrt(2.92/r),0.),.25)*1.9;
  float edge=smoothstep(3.,3.25,r)*smoothstep(10.5,7.,r);
  float speed=sqrt(.5/(r-1.));
  vec3 flow=vec3(p.z,0.,-p.x)/r*speed;
  float shift=sqrt(1.-1./r)*sqrt(1.-speed*speed)/(1.+dot(flow,normalize(v)));
  shift=mix(1.,shift*1.18,uOn.y);
  float glow=heat*(.35+1.25*n*n*1.6)*pow(shift,3.);
  float warm=clamp(heat*shift,0.,1.6);
  vec3 c=mix(vec3(.75,.16,.03),vec3(1.,.55,.14),smoothstep(.25,.75,warm));
  c=mix(c,vec3(1.,.88,.62),smoothstep(.65,1.15,warm));
  c=mix(c,vec3(.86,.93,1.),smoothstep(1.1,1.6,warm));
  float alpha=edge*clamp(.35+n*.95,0.,1.);
  return vec4(c*glow*edge*1.15,alpha);
}
vec3 sky(vec3 d){
  float s=.5,c=.866;
  d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);
  vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.1415927);
  vec3 t=textureLod(uSky,uv,0.).rgb;
  return t*t*2.1*uReady;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.y,uRes.x*1.05)-uShift;
  float st=sin(uTilt),ct=cos(uTilt);
  vec3 cam=uDist*vec3(st*cos(uTurn),ct,st*sin(uTurn));
  vec3 f=-normalize(cam);
  vec3 side=normalize(cross(f,vec3(0,1,0)));
  vec3 up=cross(side,f);
  vec3 v=normalize(f*1.5+side*uv.x+up*uv.y);
  vec3 p=cam;
  float h=dot(cross(p,v),cross(p,v));
  vec3 col=vec3(0); float clear=1.; bool fell=false;
  for(int i=0;i<190;i++){
    float r=length(p);
    if(r<1.){fell=true;break;}
    if(r>uDist+2.&&dot(p,v)>0.) break;
    float s=clamp(r*.085,.045,1.4);
    vec3 q=p;
    if(uOn.x>.5){
      vec3 k1=-1.5*h*p/pow(r,5.);
      vec3 m=p+v*s*.5; float rm=length(m);
      vec3 k2=-1.5*h*m/pow(rm,5.);
      p+=v*s+k1*s*s*.5;
      v+=k2*s;
    } else p+=v*s;
    if(uOn.z>.5&&q.y*p.y<0.){
      vec3 hit=mix(q,p,q.y/(q.y-p.y));
      vec4 g=disc(hit,v);
      col+=clear*g.rgb; clear*=1.-g.a;
      if(clear<.02) break;
    }
  }
  if(!fell) col+=clear*sky(normalize(v));
  col=1.-exp(-col*1.25);
  o=vec4(pow(col,vec3(.86)),1.);
}`;

interface Scene {
  tilt: number;
  turn: number;
  dist: number;
  lens: boolean;
  doppler: boolean;
  disc: boolean;
}

const SAY: Record<'lens' | 'doppler' | 'disc', [string, string]> = {
  lens: ['الضوء ينحني: ظهر الجزء الخلفي من القرص فوق الظل وتحته.', 'الضوء مستقيم الآن: القرص مسطح كحلقات زحل، والنجوم في أماكنها.'],
  doppler: ['الجانب المقترب منا أسطع من المبتعد.', 'الجانبان متساويان: هكذا كان سيبدو القرص لو كان ساكنًا.'],
  disc: ['عاد الغاز يضيء المشهد.', 'ثقب بلا قرص: لا يكشفه إلا تشويه النجوم خلفه.'],
};

const startScene = (): void => {
  const host = $('#bh');
  const canvas = $<HTMLCanvasElement>('#bh-canvas');
  const scene: Scene = { tilt: 80, turn: 0.6, dist: 23, lens: true, doppler: true, disc: true };
  const look = { tilt: 80, turn: 0.6, dist: 23 };
  const say = $('#bh-say');
  const tilt = $<HTMLInputElement>('#bh-tilt');
  const dist = $<HTMLInputElement>('#bh-dist');
  let dirty = true;
  let paused = reduced();
  let clock = 8;

  const labels = (): void => {
    $('#bh-tilt-out').innerHTML = rich(scene.tilt > 84 ? `${Math.round(scene.tilt)}°، من الحافة` : scene.tilt < 12 ? `${Math.round(scene.tilt)}°، من الأعلى` : `${Math.round(scene.tilt)}°`);
    $('#bh-dist-out').innerHTML = rich(`${trim(scene.dist, 1)} ضعف نصف قطر الأفق`);
    tilt.value = String(scene.tilt);
    dist.value = String(scene.dist);
    for (const r of [tilt, dist]) r.style.setProperty('--p', `${((Number(r.value) - Number(r.min)) / (Number(r.max) - Number(r.min))) * 100}%`);
    dirty = true;
  };
  tilt.addEventListener('input', () => {
    scene.tilt = tilt.valueAsNumber;
    labels();
  });
  dist.addEventListener('input', () => {
    scene.dist = dist.valueAsNumber;
    labels();
  });
  for (const b of $$('[data-bh]'))
    b.addEventListener('click', () => {
      const key = b.dataset.bh as 'lens' | 'doppler' | 'disc';
      scene[key] = !scene[key];
      b.setAttribute('aria-pressed', String(scene[key]));
      say.textContent = SAY[key][scene[key] ? 0 : 1];
      dirty = true;
    });
  const pause = $('#bh-pause');
  const setPaused = (on: boolean): void => {
    paused = on;
    pause.setAttribute('aria-pressed', String(on));
    $('span', pause).textContent = on ? 'شغّل الحركة' : 'أوقف الحركة';
  };
  pause.addEventListener('click', () => setPaused(!paused));
  setPaused(paused);
  onMotionChange(() => setPaused(reduced()));
  labels();

  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) {
    $('#bh-off').hidden = false;
    document.documentElement.dataset.webgl = 'off';
    return;
  }

  let sky: HTMLImageElement | null = null;
  let draw = (): void => undefined;
  const setup = (): void => {
    const program = compile(gl, FULLSCREEN, FRAG);
    const u = uniforms(gl, program, ['uRes', 'uShift', 'uTilt', 'uTurn', 'uDist', 'uTime', 'uOn', 'uSky', 'uReady'] as const);
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 3, 8, 255]));
    if (sky) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sky);
    draw = () => {
      const shift = getComputedStyle(host).getPropertyValue('--shift').split(',').map(Number);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform2f(u.uShift, shift[0] || 0, shift[1] || 0);
      gl.uniform1f(u.uTilt, (look.tilt * Math.PI) / 180);
      gl.uniform1f(u.uTurn, look.turn);
      gl.uniform1f(u.uDist, look.dist);
      gl.uniform1f(u.uTime, clock);
      gl.uniform3f(u.uOn, Number(scene.lens), Number(scene.doppler), Number(scene.disc));
      gl.uniform1f(u.uReady, sky ? 1 : 0.4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.classList.add('is-live');
    };
  };
  setup();

  const img = new Image();
  img.onload = () => {
    sky = img;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    dirty = true;
  };
  img.src = 'img/sky.webp';
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    canvas.classList.remove('is-live');
    draw = () => undefined;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    setup();
    dirty = true;
  });

  /** Resolution starts low and follows the measured frame time, because ray tracing cost varies widely between devices. */
  const FLOOR = 0.34;
  const STILL = Math.min(window.devicePixelRatio || 1, 1);
  let sharp = 0.5;
  let ceiling = Math.min(window.devicePixelRatio || 1, 1.5);
  let slow = 0;
  let easy = 0;
  let every = 1;
  let moved = 0;
  let count = 0;
  const resize = (): void => {
    const w = Math.round(canvas.clientWidth * sharp);
    const h = Math.round(canvas.clientHeight * sharp);
    if (!w || (canvas.width === w && canvas.height === h)) return;
    canvas.width = w;
    canvas.height = h;
    dirty = true;
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true;
  new IntersectionObserver((e) => (visible = e.at(-1)?.isIntersecting ?? true)).observe(canvas);

  let last = performance.now();
  addJob((now, dt) => {
    if (!visible) {
      last = now;
      return;
    }
    const gap = now - last;
    last = now;
    const ease = reduced() ? 1 : 1 - Math.exp(-dt / 140);
    const moving = Math.abs(scene.tilt - look.tilt) + Math.abs(scene.dist - look.dist) + Math.abs(scene.turn - look.turn) > 0.004;
    look.tilt += (scene.tilt - look.tilt) * ease;
    look.dist += (scene.dist - look.dist) * ease;
    look.turn += (scene.turn - look.turn) * ease;
    if (moved && (moving || !paused)) {
      sharp = moved;
      moved = 0;
      resize();
    }
    if (!paused) {
      clock += dt / 1000;
      slow = gap > 24 ? slow + Math.min(gap / 24, 9) : Math.max(0, slow - 0.5);
      easy = gap < 19 ? easy + 1 : 0;
      if (slow > 10 && sharp > FLOOR) {
        ceiling = sharp * 0.9;
        sharp = Math.max(FLOOR, sharp * (gap > 120 ? 0.5 : 0.78));
        slow = easy = 0;
        resize();
      } else if (slow > 20 && every < 4) {
        every += 1;
        slow = 0;
      } else if (easy > 24 && sharp < ceiling) {
        sharp = Math.min(ceiling, sharp * 1.3);
        slow = easy = 0;
        resize();
      }
    } else if (!moving && !dirty && sharp < STILL) {
      // A still frame is drawn once, so it can afford more detail than a moving one.
      moved = sharp;
      sharp = STILL;
      resize();
    }
    count += 1;
    if (!dirty && ((paused && !moving) || count % every)) return;
    draw();
    dirty = false;
  });

  let drag: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    scene.turn += (e.clientX - drag.x) * 0.006;
    scene.tilt = clamp(scene.tilt + (e.clientY - drag.y) * -0.22, 1, 89);
    drag = { x: e.clientX, y: e.clientY };
    labels();
  });
  for (const t of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(t, () => (drag = null));
};

const trace = (b: number): { d: string; fell: boolean; bend: number } => {
  let [x, y, vx, vy] = [10, -b, -1, 0];
  const h2 = b * b;
  let d = `M${x} ${y}`;
  for (let i = 0; i < 4000; i++) {
    const r = Math.hypot(x, y);
    if (r < 1) return { d, fell: true, bend: 0 };
    if (r > 14) break;
    const s = Math.min(0.05, r * 0.012);
    const k = (-1.5 * h2) / r ** 5;
    vx += k * x * s;
    vy += k * y * s;
    x += vx * s;
    y += vy * s;
    if (i % 5 === 0) d += `L${x.toFixed(3)} ${y.toFixed(3)}`;
  }
  let bend = (Math.atan2(vy, vx) - Math.PI) * -1;
  bend = ((bend % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return { d, fell: false, bend: (bend * 180) / Math.PI };
};

/** Below this impact parameter light never escapes: 3 sqrt(3) / 2 horizon radii. */
const CRITICAL = 2.598;

const startRay = (): void => {
  const range = $<HTMLInputElement>('#ray-b');
  const path = $<SVGPathElement>('#ray-path');
  const say = $('#ray-say');
  $<SVGGElement>('#ray-fan').innerHTML = [-7, -6, -5, -4, -3.2, -2.5, -1.5, -0.01, 1.5, 2.5, 3.2, 4, 5, 6, 7].map((b) => `<path d="${trace(b).d}"/>`).join('');
  const show = (): void => {
    const b = range.valueAsNumber;
    const t = trace(b);
    path.setAttribute('d', t.d);
    path.classList.toggle('is-lost', t.fell);
    range.style.setProperty('--p', `${((b - 1) / 7) * 100}%`);
    $('#ray-b-out').innerHTML = rich(`${trim(b, 2)} ضعف نصف قطر الأفق`);
    const loops = t.bend > 330 || (b < CRITICAL + 0.02 && !t.fell);
    say.innerHTML = rich(
      t.fell
        ? `سقط الشعاع في الثقب. كل ضوء يستهدف مسافة أقل من ${trim(CRITICAL, 1)} ضعف لا يعود، ولهذا يبدو الظل أوسع من الأفق.`
        : loops
          ? 'دار الشعاع حول الثقب دورة كاملة تقريبًا قبل أن يفلت.'
          : `انحنى الشعاع نحو ${fmt(t.bend)}° ثم واصل طريقه.`,
    );
  };
  range.addEventListener('input', show);
  show();
};

const KM_PER_SUN = 2.953;
const LIGHT_KM_S = 299_792.458;

const COMPARE: Record<string, string> = {
  '1': 'أفق بكتلة الشمس كلها أصغر من مدينة متوسطة. الشمس لن تصير ثقبًا أسود، فكتلتها لا تكفي.',
  '9.6': 'يمكنك قيادة سيارة حول محيط أفقه في أقل من ساعتين. هذا أقرب ثقب أسود معروف إلينا.',
  '4000000': 'أوسع من الشمس بنحو 17 مرة، ومع ذلك يتسع له مدار عطارد مرات عدة.',
  '6500000000': 'أوسع من مدار نبتون بأكثر من أربع مرات: النظام الشمسي كله يدخل فيه.',
};

const big = (km: number): string => (km >= 1e9 ? `${trim(km / 1e9, 1)} مليار كم` : km >= 1e6 ? `${trim(km / 1e6, 1)} مليون كم` : `${fmt(km)} كم`);
const span = (s: number): string =>
  s < 0.1 ? `${trim(s * 1000, 2)} جزء من ألف من الثانية` : s < 60 ? `${trim(s, 1)} ثانية` : s < 7200 ? count(Math.round(s / 60), MINUTES) : s < 172_800 ? `${trim(s / 3600, 1)} ساعة` : count(Math.round(s / 86_400), DAYS);

const startMass = (): void => {
  const chips = $$<HTMLButtonElement>('#bh-mass button');
  const show = (key: string): void => {
    const suns = Number(key);
    const radius = suns * KM_PER_SUN;
    /** Coordinate period of the innermost stable circular orbit, 2 pi 6^1.5 GM/c^3. */
    const orbit = 2 * Math.PI * 6 ** 1.5 * (radius / 2 / LIGHT_KM_S);
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.mass === key));
    $('#bh-stats').innerHTML = [
      ['قطر أفق الحدث', big(radius * 2)],
      ['قطر الظل كما نراه', big(radius * 2 * CRITICAL)],
      ['يعبره الضوء في', span((radius * 2) / LIGHT_KM_S)],
      ['دورة الغاز عند حافة القرص الداخلية', span(orbit)],
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${rich(v ?? '')}</dd></div>`)
      .join('');
    $('#bh-compare').innerHTML = rich(COMPARE[key] ?? '');
  };
  for (const c of chips) c.addEventListener('click', () => show(c.dataset.mass ?? '1'));
  show('4000000');
};

export const start = (): void => {
  startRay();
  startMass();
  try {
    startScene();
  } catch (e) {
    $('#bh-off').hidden = false;
    $('#bh-canvas').classList.remove('is-live');
    console.warn('The black hole scene is unavailable', e);
  }
};
