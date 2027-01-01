import { $ } from './env.ts';

const LEVEL = 0.16;

interface Engine {
  ctx: AudioContext;
  master: GainNode;
  chime: () => void;
}

const build = (): Engine => {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  master.connect(limiter).connect(ctx.destination);

  const echo = ctx.createDelay(2);
  echo.delayTime.value = 0.62;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.52;
  echo.connect(feedback).connect(echo);
  echo.connect(master);

  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowpass';
  warmth.frequency.value = 420;
  warmth.Q.value = 2.5;
  warmth.connect(master);
  warmth.connect(echo);
  const sweep = ctx.createOscillator();
  sweep.frequency.value = 0.035;
  const sweepDepth = ctx.createGain();
  sweepDepth.gain.value = 190;
  sweep.connect(sweepDepth).connect(warmth.frequency);
  sweep.start();

  for (const [freq, detune, level] of [
    [55, 0, 0.5],
    [55, 7, 0.4],
    [82.41, -5, 0.28],
    [110, 4, 0.2],
    [164.81, -3, 0.1],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = freq < 60 ? 'triangle' : 'sawtooth';
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const gain = ctx.createGain();
    gain.gain.value = level;
    osc.connect(gain).connect(warmth);
    osc.start();
  }

  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < samples.length; i++) {
    brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    samples[i] = brown * 3;
  }
  const wind = ctx.createBufferSource();
  wind.buffer = noise;
  wind.loop = true;
  const windGain = ctx.createGain();
  windGain.gain.value = 0.22;
  wind.connect(windGain).connect(warmth);
  wind.start();

  const notes = [440, 493.88, 587.33, 659.25, 880, 987.77];
  const chime = (): void => {
    const osc = ctx.createOscillator();
    osc.frequency.value = notes[Math.floor(Math.random() * notes.length)] ?? 440;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.07, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    osc.connect(gain).connect(echo);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 3.8);
  };
  return { ctx, master, chime };
};

export const setupAudio = (): void => {
  const button = $<HTMLButtonElement>('[data-audio]');
  let engine: Engine | null = null;
  let on = false;
  let bells = 0;
  let sleep = 0;

  const ring = (): void => {
    bells = window.setTimeout(() => {
      engine?.chime();
      ring();
    }, 5000 + Math.random() * 7000);
  };

  const set = async (next: boolean): Promise<void> => {
    on = next;
    button.setAttribute('aria-pressed', String(on));
    clearTimeout(bells);
    clearTimeout(sleep);
    engine ??= build();
    const { ctx, master } = engine;
    if (on) await ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(on ? LEVEL : 0, ctx.currentTime, on ? 0.9 : 0.25);
    if (on) ring();
    else sleep = window.setTimeout(() => void ctx.suspend(), 1500);
  };

  button.addEventListener('click', () => void set(!on));
  document.addEventListener('visibilitychange', () => {
    if (!on || !engine) return;
    void (document.hidden ? engine.ctx.suspend() : engine.ctx.resume());
  });
};
