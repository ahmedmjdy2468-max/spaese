import { PLANETS } from '../data/planets.ts';
import { $, $$, onMotionChange, reduced } from './env.ts';
import { PlanetRenderer, RAD } from './planet-gl.ts';
import { addJob, onQuality, quality } from './ticker.ts';

interface Target {
  id: string;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  visible: boolean;
  hover: number;
  spin: number;
  rate: number;
  last: number;
}

const targets = new Map<HTMLCanvasElement, Target>();
let shared: PlanetRenderer | null | undefined;

const dpr = (): number => Math.min(window.devicePixelRatio || 1, [2, 1.25, 1][quality()] ?? 1);

const renderer = (): PlanetRenderer | null => {
  if (shared === undefined) {
    shared = PlanetRenderer.create(document.createElement('canvas'));
    if (!shared) document.documentElement.dataset.webgl = 'off';
  }
  return shared;
};

const paint = (t: Target): void => {
  const r = renderer();
  if (!r) return;
  const size = Math.round(Math.min(t.canvas.clientWidth * dpr(), 900));
  if (size < 2) return;
  if (r.canvas.width < size) {
    r.canvas.width = size;
    r.canvas.height = size;
  }
  if (!r.draw(t.id, size, size, t.spin)) return;
  if (t.canvas.width !== size) {
    t.canvas.width = size;
    t.canvas.height = size;
  } else t.ctx.clearRect(0, 0, size, size);
  t.ctx.drawImage(r.canvas, 0, r.canvas.height - size, size, size, 0, 0, size, size);
  t.canvas.classList.add('is-live');
};

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const t = targets.get(e.target as HTMLCanvasElement);
      if (!t) continue;
      t.visible = e.isIntersecting;
      if (t.visible) void renderer()?.load(t.id).then(() => paint(t), () => undefined);
    }
  },
  { rootMargin: '160px' },
);

export const attachPlanet = (canvas: HTMLCanvasElement, id: string): (() => void) => {
  const ctx = canvas.getContext('2d');
  if (!ctx || !renderer()) return () => undefined;
  const look = PLANETS.find((p) => p.id === id)?.look;
  const t: Target = { id, canvas, ctx, visible: false, hover: 0, spin: 0.08, rate: look?.spin ?? 0.08, last: 0 };
  targets.set(canvas, t);
  io.observe(canvas);
  const host = canvas.closest<HTMLElement>('.pcard');
  host?.addEventListener('pointerenter', () => (t.hover = 1));
  host?.addEventListener('pointerleave', () => (t.hover = 0));
  return () => {
    io.unobserve(canvas);
    targets.delete(canvas);
  };
};

const startHero = (): void => {
  const canvas = $<HTMLCanvasElement>('#hero-canvas');
  const hero = PlanetRenderer.create(canvas);
  if (!hero) {
    document.documentElement.dataset.webgl = 'off';
    return;
  }
  const ready = hero.load('saturn', { radius: 0.43, tilt: 17 * RAD, lean: 15 * RAD, light: [0.74, 0.44, 0.5], boost: 0.82 });
  const sway: [number, number] = [0, 0];
  const aim: [number, number] = [0, 0];
  let spin = 0.1;
  let visible = true;
  let stop: (() => void) | null = null;
  let odd = false;

  const draw = (): void => {
    const size = Math.round(Math.min(canvas.clientWidth * dpr(), 1500));
    if (size < 2) return;
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    if (hero.draw('saturn', size, size, spin, sway)) canvas.classList.add('is-live');
  };
  const frame = (_now: number, dt: number): void => {
    if (!visible) return;
    const ease = 1 - Math.exp(-dt / 420);
    sway[0] += (aim[0] - sway[0]) * ease;
    sway[1] += (aim[1] - sway[1]) * ease;
    spin -= dt * 0.0000135;
    odd = !odd;
    if (quality() === 2 && odd) return;
    draw();
  };
  const sync = (): void => {
    stop?.();
    stop = null;
    if (reduced()) void ready.then(draw, () => undefined);
    else stop = addJob(frame);
  };
  new IntersectionObserver((e) => {
    visible = e[0]?.isIntersecting ?? true;
  }).observe(canvas);
  window.addEventListener(
    'pointermove',
    (e) => {
      aim[0] = (e.clientX / window.innerWidth - 0.5) * 0.09;
      aim[1] = (e.clientY / window.innerHeight - 0.5) * 0.14;
    },
    { passive: true },
  );
  canvas.addEventListener('webglcontextlost', () => {
    stop?.();
    canvas.classList.remove('is-live');
  });
  new ResizeObserver(draw).observe(canvas);
  onQuality(draw);
  onMotionChange(sync);
  sync();
};

/** Draws every planet canvas on the page, and the ringed hero planet where there is one. */
export const startPlanets = (): void => {
  if (document.querySelector('#hero-canvas')) startHero();
  for (const c of $$<HTMLCanvasElement>('canvas[data-planet-stage]')) attachPlanet(c, c.dataset.planetStage ?? '');
  for (const c of $$<HTMLCanvasElement>('canvas[data-planet]')) attachPlanet(c, c.dataset.planet ?? '');
  spinPlanets();
};

let spinning = false;
export const spinPlanets = (): void => {
  if (spinning) return;
  spinning = true;
  addJob((now) => {
    if (reduced()) return;
    for (const t of targets.values()) {
      if (!t.visible || document.querySelector('dialog[open]')?.contains(t.canvas) === false) continue;
      const gap = quality() === 2 ? (t.hover ? 33 : Infinity) : t.hover ? 0 : 32;
      if (now - t.last < gap) continue;
      const dt = t.last ? Math.min(now - t.last, 80) : 16;
      t.last = now;
      t.spin -= dt * 0.00032 * t.rate * (1 + t.hover * 3);
      paint(t);
    }
  });
};
