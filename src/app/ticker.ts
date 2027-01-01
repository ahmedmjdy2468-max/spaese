type Frame = (now: number, dt: number) => void;

const jobs = new Set<Frame>();
let handle = 0;
let last = 0;

/** 0 is full quality, 1 lowers canvas resolution, 2 also drops glass blur and halves canvas rates. */
let tier = 0;
let slowFrames = 0;
let samples = 0;
const tierListeners: Array<(tier: number) => void> = [];

export const quality = (): number => tier;
export const onQuality = (fn: (tier: number) => void): void => {
  tierListeners.push(fn);
};

const SAMPLE = 75;

const govern = (dt: number): void => {
  if (tier === 2 || dt > 250) return;
  samples += 1;
  if (dt > 21) slowFrames += 1;
  if (samples < SAMPLE) return;
  if (slowFrames > SAMPLE * 0.35) {
    tier += 1;
    document.documentElement.dataset.fx = tier === 2 ? 'lite' : 'mid';
    for (const fn of tierListeners) fn(tier);
  }
  samples = 0;
  slowFrames = 0;
};

const loop = (now: number): void => {
  handle = requestAnimationFrame(loop);
  const dt = now - last;
  last = now;
  govern(dt);
  const step = Math.min(dt, 64);
  for (const job of jobs) job(now, step);
};

const start = (): void => {
  if (handle || jobs.size === 0 || document.hidden) return;
  last = performance.now();
  handle = requestAnimationFrame(loop);
};

const stop = (): void => {
  cancelAnimationFrame(handle);
  handle = 0;
};

document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

export const addJob = (fn: Frame): (() => void) => {
  jobs.add(fn);
  start();
  return () => {
    jobs.delete(fn);
    if (jobs.size === 0) stop();
  };
};
