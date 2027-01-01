import { CLASS_LABEL, PLANETS, type Planet } from '../../data/planets.ts';
import { discShare } from '../../render/planets.ts';
import { icon } from '../../render/icons.ts';
import { actions } from '../../render/parts.ts';
import { dateAr, esc, fmt, rich, trim } from '../../render/text.ts';
import { $, $$, clamp, onMotionChange, reduced } from '../env.ts';
import { AU_KM, placeOf, shapeOf } from '../orbit-math.ts';
import { syncSaved } from '../saved.ts';
import { addJob, onQuality, quality } from '../ticker.ts';

/** Radius of the outermost orbit in map units. */
const EDGE = 435;
/** Evenly readable orbits for the default view. */
const CLEAR = [80, 110, 144, 180, 250, 318, 380, EDGE];
const SIZE = [11, 16, 17, 13, 40, 34, 25, 25];
const COLOR = ['#b3a89f', '#e8c27a', '#6fa8f2', '#dd7650', '#d9ab80', '#ecd08e', '#92dfe6', '#6a8cf0'];
const SPEEDS = [
  { days: 1, text: 'يوم كل ثانية' },
  { days: 7, text: 'أسبوع كل ثانية' },
  { days: 30.44, text: 'شهر كل ثانية' },
  { days: 91.3, text: 'ثلاثة أشهر كل ثانية' },
  { days: 365.25, text: 'سنة كل ثانية' },
  { days: 1826, text: 'خمس سنوات كل ثانية' },
];
const DAY = 86_400_000;
/** The orbital elements are only valid for these years. */
const FIRST = Date.UTC(1800, 0, 2);
const LAST = Date.UTC(2049, 11, 30);
const LIGHT_KM_S = 299_792.458;
const OUTER_AU = shapeOf('neptune').a;

interface Body {
  planet: Planet;
  i: number;
  img: HTMLImageElement;
  a: number;
  e: number;
  peri: number;
  x: number;
  y: number;
  /** Position on screen after the last draw. */
  sx: number;
  sy: number;
  size: number;
}

export const start = (): void => {
  const root = $('#map');
  const canvas = $<HTMLCanvasElement>('#map-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const panel = $('#map-panel');
  const hint = $('#map-hint');
  const range = $<HTMLInputElement>('#map-speed');

  const bodies: Body[] = PLANETS.map((planet, i) => {
    const img = new Image();
    img.src = `img/planets/thumb-${planet.id}.webp`;
    img.onload = () => (dirty = true);
    return { planet, i, img, ...shapeOf(planet.id), x: 0, y: 0, sx: 0, sy: 0, size: 0 };
  });

  let W = 0;
  let H = 0;
  let time = Date.now();
  let playing = !reduced();
  let simple = window.innerWidth < 640;
  let top = simple;
  let spread = 0;
  let trueScale = false;
  let tilt = top ? 1 : 0.46;
  const cam = { x: 0, y: 0, zoom: 1 };
  const aim = { x: 0, y: 0, zoom: 1 };
  let selected: Body | 'sun' | null = null;
  let hover: Body | null = null;
  let dirty = true;
  let shownAt = 0;
  let visible = true;
  let skip = false;

  /** `spread` runs from 0 (readable spacing) to 1 (true spacing), so the change can be animated. */
  const radius = (b: Body): number => CLEAR[b.i]! * (1 - spread) + (b.a / OUTER_AU) * EDGE * spread;

  const place = (): void => {
    const at = new Date(time);
    for (const b of bodies) {
      const p = placeOf(b.planet.id, at);
      const r = (radius(b) * p.distanceAu) / b.a;
      b.x = r * Math.cos(p.longitude);
      b.y = r * Math.sin(p.longitude);
    }
  };

  /** The list of planets covers one side of a wide screen, so the map is centred in what is left. */
  const middle = (): number => (W > 719 ? (W - 150) / 2 : W / 2);
  const base = (): number => Math.min((middle() * 0.94) / EDGE, (H * 0.43) / (EDGE * Math.max(tilt, 0.52)));
  const toScreen = (x: number, y: number): [number, number] => {
    const s = base() * cam.zoom;
    return [middle() + (x - cam.x) * s, H / 2 - (y - cam.y) * s * tilt];
  };

  const random = (() => {
    let s = 7;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  const belt = Array.from({ length: 620 }, () => ({ au: 2.1 + (random() + random()) * 0.6, turn: random() * Math.PI * 2, glow: 0.2 + random() * 0.5 }));

  const orbitPoint = (b: Body, angle: number): [number, number] => {
    const r = (radius(b) * (1 - b.e * b.e)) / (1 + b.e * Math.cos(angle - b.peri));
    return toScreen(r * Math.cos(angle), r * Math.sin(angle));
  };

  const drawOrbit = (b: Body): void => {
    const on = b === selected || b === hover;
    ctx.beginPath();
    for (let k = 0; k <= 160; k++) ctx.lineTo(...orbitPoint(b, (k / 160) * Math.PI * 2));
    ctx.strokeStyle = on ? 'rgba(245,196,81,.75)' : 'rgba(214,196,255,.2)';
    ctx.lineWidth = on ? 1.6 : 1;
    ctx.stroke();
    if (simple) return;
    const here = Math.atan2(b.y, b.x);
    ctx.strokeStyle = COLOR[b.i] ?? '#fff';
    ctx.lineWidth = 2;
    for (let k = 0; k < 22; k++) {
      ctx.globalAlpha = 0.75 * (1 - k / 22) ** 1.6;
      ctx.beginPath();
      ctx.moveTo(...orbitPoint(b, here - k * 0.045));
      ctx.lineTo(...orbitPoint(b, here - (k + 1.1) * 0.045));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  const drawSun = (): void => {
    const [x, y] = toScreen(0, 0);
    const grow = clamp(cam.zoom ** 0.5, 0.8, 2.6);
    const mercuryOrbitPx = radius(bodies[0]!) * base() * cam.zoom;
    const r = Math.min(26 * grow * (1 - spread * 0.45), Math.max(7, mercuryOrbitPx * 0.52));
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
    halo.addColorStop(0, 'rgba(255,214,120,.55)');
    halo.addColorStop(0.35, 'rgba(245,170,60,.16)');
    halo.addColorStop(1, 'rgba(245,170,60,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
    const core = ctx.createRadialGradient(x, y, 0, x, y, r);
    core.addColorStop(0, '#fffbe9');
    core.addColorStop(0.55, '#ffdf8a');
    core.addColorStop(0.92, '#f2a93b');
    core.addColorStop(1, 'rgba(242,169,59,0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawBelt = (): void => {
    if (simple) return;
    ctx.fillStyle = '#cdbfae';
    const turned = (time / DAY / 1680) * Math.PI * 2;
    const [inner, outer] = [bodies[3]!, bodies[4]!];
    for (const d of belt) {
      const t = (d.au - inner.a) / (outer.a - inner.a);
      const r = radius(inner) + (radius(outer) - radius(inner)) * (t * 1.15 + 0.06 * (1 - spread));
      const [x, y] = toScreen(r * Math.cos(d.turn + turned), r * Math.sin(d.turn + turned));
      if (x < 0 || y < 0 || x > W || y > H) continue;
      ctx.globalAlpha = d.glow * 0.7;
      ctx.fillRect(x, y, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
  };

  /** Labels are placed in order of importance and skipped where they would cover another one. */
  const drawLabels = (list: Body[]): void => {
    const taken: Array<[number, number, number, number]> = [];
    ctx.font = `600 ${simple ? 17 : 15}px Tajawal, sans-serif`;
    ctx.textAlign = 'center';
    const order = [...list].sort((a, b) => Number(b === selected || b === hover) - Number(a === selected || a === hover) || b.size - a.size);
    for (const b of order) {
      const half = ctx.measureText(b.planet.name).width / 2 + 4;
      const x = clamp(b.sx, half, W - half);
      const spots = [b.sy + b.size / 2 + 18, b.sy - b.size / 2 - 9];
      const y = spots.find((s) => !taken.some(([l, t, r, u]) => x + half > l && x - half < r && s + 4 > t && s - 15 < u));
      if (y === undefined) continue;
      taken.push([x - half, y - 15, x + half, y + 4]);
      ctx.fillStyle = 'rgba(5,3,10,.7)';
      ctx.fillText(b.planet.name, x + 1, y + 1);
      ctx.fillStyle = b === selected || b === hover ? '#f5c451' : '#f4f0fa';
      ctx.fillText(b.planet.name, x, y);
    }
  };

  const draw = (): void => {
    const dpr = canvas.width / W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const b of bodies) drawOrbit(b);
    drawBelt();
    const grow = clamp(cam.zoom ** 0.62, 0.6, 5) * (simple ? 1.15 : 1) * clamp(Math.min(W, H * 1.4) / 900, 0.62, 1.15);
    for (const b of bodies) {
      [b.sx, b.sy] = toScreen(b.x, b.y);
      b.size = Math.max(5, SIZE[b.i]! * grow * (1 - spread * 0.4));
    }
    const order = [...bodies].sort((a, b) => a.sy - b.sy);
    const [, sunY] = toScreen(0, 0);
    let sunDone = false;
    for (const b of order) {
      if (!sunDone && b.sy > sunY) {
        drawSun();
        sunDone = true;
      }
      if (b.sx < -80 || b.sx > W + 80 || b.sy < -80 || b.sy > H + 80) continue;
      const full = b.size / discShare(b.planet.look.ring);
      if (b === selected) {
        ctx.strokeStyle = '#f5c451';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.sx, b.sy, b.size / 2 + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (b.img.complete && b.img.naturalWidth) ctx.drawImage(b.img, b.sx - full / 2, b.sy - full / 2, full, full);
      else {
        ctx.fillStyle = COLOR[b.i] ?? '#fff';
        ctx.beginPath();
        ctx.arc(b.sx, b.sy, b.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (!sunDone) drawSun();
    drawLabels(bodies.filter((b) => b.sx > -20 && b.sx < W + 20 && b.sy > -20 && b.sy < H + 20));
  };

  const minutes = (km: number): string => {
    const m = km / LIGHT_KM_S / 60;
    return m < 60 ? `${trim(m, 1)} دقيقة` : `${trim(m / 60, 1)} ساعة`;
  };

  const live = (): void => {
    if (!selected || selected === 'sun') return;
    const at = new Date(time);
    const p = placeOf(selected.planet.id, at);
    const earth = placeOf('earth', at);
    const dx = p.distanceAu * Math.cos(p.longitude) - earth.distanceAu * Math.cos(earth.longitude);
    const dy = p.distanceAu * Math.sin(p.longitude) - earth.distanceAu * Math.sin(earth.longitude);
    const fromEarth = Math.hypot(dx, dy) * AU_KM;
    const put = (k: string, v: string): void => {
      const el = panel.querySelector(`[data-live="${k}"]`);
      if (el) el.innerHTML = rich(v);
    };
    put('sun', `${fmt((p.distanceAu * AU_KM) / 1e6)} مليون كم`);
    put('speed', `${fmt(p.speedKmS * 3600)} كم/س`);
    put('light', minutes(p.distanceAu * AU_KM));
    put('earth', selected.planet.id === 'earth' ? 'أنت هنا' : `نحو ${fmt(fromEarth / 1e6)} مليون كم`);
  };

  const showPanel = (): void => {
    for (const b of $$('#map-planets button')) b.setAttribute('aria-pressed', String(selected !== null && b.dataset.body === (selected === 'sun' ? 'sun' : selected.planet.id)));
    panel.hidden = selected === null;
    root.classList.toggle('has-panel', selected !== null);
    if (selected === null) return;
    const close = `<button type="button" class="iconbtn map__close" id="map-close" aria-label="أغلق المعلومات">${icon('close')}</button>`;
    if (selected === 'sun') {
      panel.innerHTML = `${close}<p class="detail__kind">نجم</p><h2>الشمس</h2><p>مركز النظام كله، وفيها ${rich('99.8%')} من كتلته. يصل ضوؤها إلى الأرض في ${rich('8.3')} دقائق وإلى نبتون في نحو أربع ساعات.</p><a class="btn btn--line" href="./topic-sun.html">صفحة الشمس${icon('forward')}</a>`;
    } else {
      const { planet: p } = selected;
      const ref = `planet:${p.id}`;
      panel.innerHTML = `${close}<p class="detail__kind">${CLASS_LABEL[p.cls]}</p><h2>${p.name}</h2><p>${esc(p.epithet)}</p>
        <dl><div><dt>بعده عن الشمس في هذا التاريخ</dt><dd data-live="sun"></dd></div><div><dt>سرعته في مداره</dt><dd data-live="speed"></dd></div><div><dt>يصله ضوء الشمس بعد</dt><dd data-live="light"></dd></div><div><dt>بعده عن الأرض</dt><dd data-live="earth"></dd></div></dl>
        <div class="map__go"><a class="btn btn--line" href="./planet-${p.id}.html">كل التفاصيل${icon('forward')}</a>${actions(ref, p.name, p.epithet, `img/planets/thumb-${p.id}.webp`, `./planet-${p.id}.html`)}</div>`;
      syncSaved();
      live();
    }
  };

  const fit = (): void => {
    selected = null;
    Object.assign(aim, { x: 0, y: 0, zoom: 1 });
    showPanel();
    dirty = true;
  };

  const select = (b: Body | 'sun' | null): void => {
    if (b === null) return fit();
    selected = b;
    const wide = b === 'sun' ? 2.6 : clamp((EDGE * 0.62) / radius(b), 1.35, trueScale ? 26 : 3.4);
    aim.zoom = simple ? Math.min(wide, 2) : wide;
    if (b === 'sun') Object.assign(aim, { x: 0, y: 0 });
    showPanel();
    dirty = true;
  };

  const zoomBy = (k: number, px = middle(), py = H / 2): void => {
    const next = clamp(aim.zoom * k, 0.7, 60);
    const s0 = base() * aim.zoom;
    const s1 = base() * next;
    if (!selected) {
      aim.x += (px - middle()) * (1 / s0 - 1 / s1);
      aim.y -= ((py - H / 2) / tilt) * (1 / s0 - 1 / s1);
    }
    aim.zoom = next;
    dirty = true;
  };

  const stamp = (): void => {
    $('#map-date').innerHTML = rich(dateAr(new Date(time).toISOString()));
    live();
  };

  const setPlaying = (on: boolean): void => {
    playing = on;
    $('#map-play').setAttribute('aria-pressed', String(on));
    $('#map-play').setAttribute('aria-label', on ? 'أوقف الحركة' : 'شغّل الحركة');
  };

  const setSimple = (on: boolean): void => {
    simple = on;
    top = on || top;
    root.classList.toggle('is-simple', on);
    $('#map-simple').setAttribute('aria-pressed', String(on));
    $('#map-top').setAttribute('aria-pressed', String(top));
    dirty = true;
  };

  addJob((now, dt) => {
    const ease = reduced() ? 1 : 1 - Math.exp(-dt / 190);
    if (playing) {
      time += (dt / 1000) * SPEEDS[Number(range.value)]!.days * DAY;
      if (time > LAST || time < FIRST) {
        time = clamp(time, FIRST, LAST);
        setPlaying(false);
      }
    }
    const goal = top ? 1 : H > W ? 0.8 : 0.46;
    const wantSpread = trueScale ? 1 : 0;
    const moving = Math.abs(goal - tilt) > 0.001 || Math.abs(wantSpread - spread) > 0.001;
    tilt += (goal - tilt) * ease;
    spread += (wantSpread - spread) * ease;
    place();
    if (selected && selected !== 'sun') Object.assign(aim, { x: selected.x, y: selected.y });
    const before = cam.x + cam.y + cam.zoom;
    const follow = selected && playing ? 1 - Math.exp(-dt / 90) : ease;
    cam.x += (aim.x - cam.x) * follow;
    cam.y += (aim.y - cam.y) * follow;
    cam.zoom += (aim.zoom - cam.zoom) * ease;
    skip = quality() === 2 && !skip;
    if (!visible || (skip && !dirty)) return;
    if (!playing && !moving && !dirty && Math.abs(cam.x + cam.y + cam.zoom - before) < 0.002) return;
    draw();
    dirty = false;
    if (now - shownAt > 180) {
      shownAt = now;
      stamp();
    }
  });

  const resize = (): void => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    W = r.width;
    H = r.height;
    const dpr = Math.min(window.devicePixelRatio || 1, [2, 1.5, 1][quality()] ?? 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    place();
    draw();
  };
  new ResizeObserver(resize).observe(canvas);
  onQuality(resize);
  new IntersectionObserver((e) => (visible = e.at(-1)?.isIntersecting ?? true)).observe(canvas);

  const near = (x: number, y: number): Body | 'sun' | null => {
    let best: Body | null = null;
    let gap = Infinity;
    for (const b of bodies) {
      const d = Math.hypot(b.sx - x, b.sy - y) - b.size / 2;
      if (d < 16 && d < gap) [best, gap] = [b, d];
    }
    const [sx, sy] = toScreen(0, 0);
    return best ?? (Math.hypot(sx - x, sy - y) < 26 ? 'sun' : null);
  };

  const fingers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  const local = (e: PointerEvent | WheelEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const [x, y] = local(e);
    fingers.set(e.pointerId, { x, y });
    if (fingers.size === 1) travelled = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = local(e);
    const was = fingers.get(e.pointerId);
    if (!was) {
      const b = near(x, y);
      hover = b === 'sun' ? null : b;
      canvas.style.cursor = b ? 'pointer' : '';
      dirty = true;
      return;
    }
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const k = Math.hypot(x - other.x, y - other.y) / Math.max(20, Math.hypot(was.x - other.x, was.y - other.y));
      zoomBy(k, (x + other.x) / 2, (y + other.y) / 2);
      travelled = 99;
    } else {
      travelled += Math.abs(x - was.x) + Math.abs(y - was.y);
      if (travelled > 6) {
        if (selected) {
          selected = null;
          showPanel();
        }
        const s = base() * cam.zoom;
        aim.x = clamp(aim.x - (x - was.x) / s, -EDGE * 1.1, EDGE * 1.1);
        aim.y = clamp(aim.y + (y - was.y) / (s * tilt), -EDGE * 1.1, EDGE * 1.1);
        dirty = true;
      }
    }
    fingers.set(e.pointerId, { x, y });
  });
  const lift = (e: PointerEvent): void => {
    if (!fingers.delete(e.pointerId) || e.type === 'pointercancel' || travelled > 6) return;
    const b = near(...local(e));
    if (b) select(b);
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('dblclick', (e) => zoomBy(1.8, ...local(e as unknown as PointerEvent)));

  let hintTimer = 0;
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomBy(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0035)), ...local(e));
        return;
      }
      hint.textContent = 'للتكبير: اضغط Ctrl مع عجلة الفأرة، أو استخدم أزرار التكبير';
      hint.classList.add('is-on');
      clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => hint.classList.remove('is-on'), 1600);
    },
    { passive: false },
  );
  canvas.addEventListener('keydown', (e) => {
    const step = 60 / (base() * cam.zoom);
    const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const by = move[e.key];
    if (by) {
      e.preventDefault();
      if (selected) {
        selected = null;
        showPanel();
      }
      aim.x += by[0];
      aim.y += by[1];
      dirty = true;
    } else if (e.key === '+' || e.key === '=') zoomBy(1.35);
    else if (e.key === '-') zoomBy(1 / 1.35);
    else if (e.key === '0' || e.key === 'Escape') fit();
  });

  for (const b of $$('[data-zoom]')) b.addEventListener('click', () => (b.dataset.zoom === 'fit' ? fit() : zoomBy(b.dataset.zoom === 'in' ? 1.5 : 1 / 1.5)));
  $('#map-planets').addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-body]')?.dataset.body;
    if (id) select(id === 'sun' ? 'sun' : (bodies.find((b) => b.planet.id === id) ?? null));
  });
  panel.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('#map-close')) return;
    fit();
    canvas.focus({ preventScroll: true });
  });
  $('#map-play').addEventListener('click', () => setPlaying(!playing));
  $('#map-now').addEventListener('click', () => {
    time = Date.now();
    setPlaying(false);
    dirty = true;
    stamp();
  });
  const speedText = (): void => {
    const s = SPEEDS[Number(range.value)]!;
    $('#map-speed-text').textContent = s.text;
    range.setAttribute('aria-valuetext', s.text);
    range.style.setProperty('--p', `${(Number(range.value) / 5) * 100}%`);
  };
  range.addEventListener('input', speedText);
  $('#map-scale').addEventListener('click', (e) => {
    trueScale = !trueScale;
    (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(trueScale));
    if (selected) select(selected);
    dirty = true;
  });
  $('#map-top').addEventListener('click', () => {
    top = !top;
    $('#map-top').setAttribute('aria-pressed', String(top));
    dirty = true;
  });
  $('#map-simple').addEventListener('click', () => setSimple(!simple));
  onMotionChange(() => reduced() && setPlaying(false));

  speedText();
  setSimple(simple);
  setPlaying(playing);
  resize();
  stamp();
};
