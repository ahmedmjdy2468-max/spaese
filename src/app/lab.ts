import { BODIES, CRAFTS, DESTINATIONS, EARTH_YEAR, LIGHT_KMH, LUNAR_DAY, TRIPS, WORLDS, type Craft, type Destination } from '../data/lab.ts';
import { icon } from '../render/icons.ts';
import { count, DAYS, fmt, HOURS, MINUTES, rich, SECONDS, trim, YEARS, type Noun } from '../render/text.ts';
import { $, $$, reduced } from './env.ts';
import { addJob } from './ticker.ts';

interface Field {
  input: HTMLInputElement;
  range: HTMLInputElement;
  error: HTMLElement;
  min: number;
  max: number;
  value: number;
  message: string;
}

const read = (f: Field): boolean => {
  const n = f.input.valueAsNumber;
  const ok = Number.isFinite(n) && n >= f.min && n <= f.max;
  f.input.setAttribute('aria-invalid', String(!ok));
  f.error.innerHTML = ok ? '' : rich(f.message);
  if (ok) f.value = n;
  return ok;
};

const field = (id: string, message: string): Field => {
  const input = $<HTMLInputElement>(`#${id}`);
  return {
    input,
    range: $<HTMLInputElement>(`[data-for="${id}"]`),
    error: $(`#${id}-err`),
    min: Number(input.min),
    max: Number(input.max),
    value: input.valueAsNumber,
    message,
  };
};

const fill = (r: HTMLInputElement): void =>
  r.style.setProperty('--p', `${((Number(r.value) - Number(r.min)) / (Number(r.max) - Number(r.min))) * 100}%`);

const setupCalculator = (): void => {
  const weight = field('lab-weight', 'أدخل وزنًا بين 1 و500 كغ.');
  const age = field('lab-age', 'أدخل عمرًا بين 0 و120 سنة.');
  const top = Math.max(...WORLDS.map((w) => w.gravity));

  const show = (): void => {
    for (const w of WORLDS) {
      const row = $(`[data-world="${w.id}"]`);
      const kg = weight.value * w.gravity;
      const days = age.value * EARTH_YEAR;
      $('[data-kg]', row).innerHTML = rich(`${trim(kg, 1)} كغ`);
      $('i', row).style.transform = `scaleX(${(w.gravity / top).toFixed(3)})`;
      $('[data-age]', row).innerHTML =
        w.id === 'moon'
          ? rich(`${trim(age.value, 1)} سنة، أي ${fmt(days / LUNAR_DAY)} يومًا قمريًا`)
          : rich(`${trim(days / w.yearDays, days / w.yearDays < 10 ? 2 : 1)} سنة من سنواته`);
    }
  };

  for (const f of [weight, age]) {
    fill(f.range);
    f.input.addEventListener('input', () => {
      if (!read(f)) return;
      f.range.value = String(f.value);
      fill(f.range);
      show();
    });
    f.range.addEventListener('input', () => {
      f.input.value = f.range.value;
      fill(f.range);
      read(f);
      show();
    });
  }
  $('#lab-form').addEventListener('submit', (e) => e.preventDefault());
  show();
};

const rounded = (n: number): number => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

const SCALES: Array<[number, number, Noun]> = [
  [60, 1, SECONDS],
  [3600, 60, MINUTES],
  [172_800, 3600, HOURS],
  [63_115_200, 86_400, DAYS],
  [Infinity, 31_557_600, YEARS],
];

export const duration = (seconds: number): string => {
  const [, unit, noun] = SCALES.find(([limit]) => seconds < limit) ?? (SCALES[4] as [number, number, Noun]);
  const n = seconds / unit;
  if (noun === YEARS && n >= 1e9) return `${trim(n / 1e9, 1)} مليار سنة`;
  if (noun === YEARS && n >= 1e6) return `${trim(n / 1e6, 1)} مليون سنة`;
  if (noun === YEARS && n >= 1e4) return `${trim(Math.round(n / 100) / 10, 1)} ألف سنة`;
  return count(rounded(n), noun);
};

const length = (km: number): string => {
  if (km >= 1e9) return `${trim(km / 1e9, 2)} مليار كم`;
  if (km >= 1e6) return `${trim(km / 1e6, 2)} مليون كم`;
  return `${fmt(km)} كم`;
};

const RACE_MS = 2600;

const setupRace = (): void => {
  const race = $('#race');
  const light = $('.race__lane--light i', race);
  const craft = $('.race__lane--craft i', race);
  let runs: Animation[] = [];

  const picked = <T extends { id: string }>(name: string, list: T[]): T => {
    const id = $<HTMLInputElement>(`input[name="${name}"]:checked`).value;
    return list.find((x) => x.id === id) ?? (list[0] as T);
  };

  const go = (dest: Destination, ship: Craft): void => {
    for (const a of runs) a.cancel();
    const share = ship.kmh / LIGHT_KMH;
    const at = (n: number): Keyframe => ({ insetInlineStart: `${(n * 100).toFixed(4)}%` });
    light.style.insetInlineStart = '100%';
    craft.style.insetInlineStart = `${(share * 100).toFixed(4)}%`;
    if (!reduced())
      runs = [
        light.animate([at(0), at(1)], { duration: RACE_MS, easing: 'linear' }),
        craft.animate([at(0), at(share)], { duration: RACE_MS, easing: 'linear' }),
      ];
    $('[data-light-time]', race).innerHTML = rich(duration((dest.km / LIGHT_KMH) * 3600));
    $('[data-craft-time]', race).innerHTML = rich(duration((dest.km / ship.kmh) * 3600));
    $('[data-craft-name]', race).innerHTML = rich(ship.name);
    $('#race-note').innerHTML = rich(
      `حين يصل الضوء إلى وجهته لا تكون المركبة قد قطعت سوى ${length(dest.km * share)} من ${dest.distanceText}. الضوء أسرع منها ${fmt(LIGHT_KMH / ship.kmh)} مرة.`,
    );
    $('#race-assume').innerHTML = rich(
      `${dest.name}: ${dest.note} ${ship.name}: ${ship.note}، ${fmt(ship.kmh)} كم/س. الحساب مبسط، يفترض خطًا مستقيمًا وسرعة ثابتة بلا تسارع ولا جاذبية.`,
    );
  };

  const update = (): void => go(picked('dest', DESTINATIONS), picked('craft', CRAFTS));
  for (const r of $$('.travel input')) r.addEventListener('change', update);
  $('#race-go').addEventListener('click', update);
  update();
};

const setupSizes = (): void => {
  const a = $<HTMLSelectElement>('#size-a');
  const b = $<HTMLSelectElement>('#size-b');
  const view = $('#size-view');
  const show = (): void => {
    const pair = [a, b].map((s) => BODIES.find((x) => x.id === s.value) ?? BODIES[0]!);
    const [one, two] = pair as [(typeof BODIES)[number], (typeof BODIES)[number]];
    const large = one.km >= two.km ? one : two;
    const small = large === one ? two : one;
    /** The pair is measured against the width of the view, so it fits every screen. */
    const share = Math.min(0.62, 0.8 / (1 + small.km / large.km));
    view.innerHTML = pair
      .map((x) => {
        const d = (x.km / large.km) * share * 100;
        return `<figure class="is-${x.id}" style="--d:${d.toFixed(3)}cqw;--s:${(d / x.disc).toFixed(3)}cqw"><span><img src="${x.img}" alt="" width="420" height="420"></span><figcaption>${x.name}<bdi dir="rtl">${rich(`${fmt(x.km)} كم`)}</bdi></figcaption></figure>`;
      })
      .join('');
    const ratio = large.km / small.km;
    $('#size-note').innerHTML = rich(
      ratio === 1
        ? 'اخترت الجرم نفسه مرتين. جرّب اثنين مختلفين.'
        : `قطر ${large.name} يعادل ${trim(ratio, 1)} من قطر ${small.name}، ويتسع حجمه لنحو ${ratio ** 3 < 10 ? trim(ratio ** 3, 1) : fmt(Number((ratio ** 3).toPrecision(2)))} كرة بحجمه.`,
    );
  };
  for (const s of [a, b]) s.addEventListener('change', show);
  show();
};

const LIGHT_KMS = LIGHT_KMH / 3600;

const lightTime = (km: number): string => {
  const s = km / LIGHT_KMS;
  return s < 60 ? `${trim(s, 2)} ثانية` : s < 3600 ? `${trim(s / 60, 1)} دقيقة` : `${trim(s / 3600, 1)} ساعة`;
};

const setupLightRun = (): void => {
  const track = $('#light-track');
  const clock = $('#light-clock');
  const state = $('#light-state');
  const go = $('#light-go');
  const rate = $<HTMLSelectElement>('#light-rate');
  const chips = $$<HTMLButtonElement>('#light-trips button');
  let trip = TRIPS[0]!;
  let elapsed = 0;
  let stop: (() => void) | null = null;

  const end = (): number => trip.stops.at(-1)!.km;
  const time = (s: number): string => {
    const whole = Math.floor(s);
    const pad = (n: number): string => String(n).padStart(2, '0');
    return trip.id === 'moon' ? s.toFixed(2) : `${pad(Math.floor(whole / 3600))}:${pad(Math.floor(whole / 60) % 60)}:${pad(whole % 60)}`;
  };
  const paint = (): void => {
    const km = Math.min(elapsed * LIGHT_KMS, end());
    track.style.setProperty('--at', `${(km / end()) * 100}%`);
    clock.innerHTML = `<bdi dir="ltr">${time(km / LIGHT_KMS)}</bdi>${trip.id === 'moon' ? ' ثانية' : ''}`;
    const passed = trip.stops.filter((s) => s.km <= km + 1).at(-1);
    for (const el of $$('.lightrun [data-stop]')) el.classList.toggle('is-lit', Number(el.dataset.stop) <= km + 1);
    const text = km >= end() ? `وصل إلى ${passed?.name}` : passed ? `تجاوز ${passed.name}` : elapsed ? `في الطريق من ${trip.from}` : 'جاهز للانطلاق';
    if (state.textContent !== text) state.textContent = text;
  };
  const halt = (): void => {
    stop?.();
    stop = null;
    go.innerHTML = `${elapsed ? 'أعد الإطلاق' : 'أطلق الضوء'}${icon(elapsed ? 'replay' : 'forward')}`;
  };
  const pick = (id: string): void => {
    trip = TRIPS.find((t) => t.id === id) ?? trip;
    elapsed = 0;
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.trip === trip.id));
    rate.value = trip.id === 'moon' ? '1' : trip.id === 'inner' ? '100' : '1000';
    track.innerHTML = `<i class="lightrun__beam"></i><span style="--x:0%" class="is-lit">${trip.from}</span>${trip.stops.map((s) => `<span data-stop="${s.km}" style="--x:${((s.km / end()) * 100).toFixed(2)}%">${s.name}</span>`).join('')}`;
    $('#light-stops').innerHTML = trip.stops.map((s) => `<li data-stop="${s.km}"><span>${s.name}</span><b>${rich(lightTime(s.km))}</b></li>`).join('');
    halt();
    paint();
  };
  for (const c of chips) c.addEventListener('click', () => pick(c.dataset.trip ?? 'moon'));
  go.addEventListener('click', () => {
    if (stop) {
      halt();
      return;
    }
    elapsed = 0;
    go.innerHTML = `أوقف${icon('pause')}`;
    stop = addJob((_now, dt) => {
      elapsed += (dt / 1000) * Number(rate.value);
      paint();
      if (elapsed * LIGHT_KMS >= end()) halt();
    });
  });
  pick('moon');
};

export const setupLab = (): void => {
  setupCalculator();
  setupRace();
  setupSizes();
  setupLightRun();
};
