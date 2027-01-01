import { CLASS_LABEL, PLANETS, type Planet } from '../data/planets.ts';
import { icon } from './icons.ts';
import { filters, sourceLink, stats, thumb } from './parts.ts';
import { esc, fmt, rich, trim } from './text.ts';

const card = (p: Planet): string => `
  <li class="pcard glass reveal" data-cls="${p.cls}" data-entity="planet:${p.id}">
    <div class="pcard__view">
      <img src="img/planets/thumb-${p.id}.webp" alt="" width="420" height="420" loading="lazy" decoding="async">
      <canvas data-planet="${p.id}" aria-hidden="true"></canvas>
    </div>
    <h3>${p.name}</h3>
    <p class="pcard__epithet">${esc(p.epithet)}</p>
    <p class="pcard__meta">${rich(`${fmt(p.diameterKm)} كم`)}</p>
    <button type="button" class="cover" data-open="planet:${p.id}" aria-haspopup="dialog"><span class="sr">استكشف ${p.name}</span></button>
  </li>`;

/** Ring radii are evenly spaced so that every orbit stays readable. */
export const ORRERY_RADII = [44, 68, 94, 120, 156, 190, 222, 250];
const DOT = [4, 6, 6.5, 5, 12, 10.5, 8, 8];

const orrery = (): string => `
  <figure class="orrery reveal">
    <svg viewBox="-280 -280 560 560" role="group" aria-label="خريطة المجموعة الشمسية">
      <defs><radialGradient id="sun"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".45" stop-color="#F5C451"/><stop offset="1" stop-color="#D4AF37" stop-opacity="0"/></radialGradient></defs>
      ${ORRERY_RADII.map((r) => `<circle class="orrery__ring" r="${r}"/>`).join('')}
      <circle r="30" fill="url(#sun)"/>
      ${PLANETS.map(
        (p, i) => `
        <g class="orrery__planet" data-orbit="${p.id}" data-cls="${p.cls}" data-open="planet:${p.id}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="${p.name}" transform="translate(${ORRERY_RADII[i]} 0)">
          <circle class="orrery__hit" r="17"/><circle class="orrery__dot orrery__dot--${p.id}" r="${DOT[i]}"/><text y="${-(DOT[i] ?? 6) - 7}">${p.name}</text>
        </g>`,
      ).join('')}
    </svg>
    <figcaption>مواقع الكواكب حول الشمس اليوم. الاتجاهات محسوبة، والمسافات والأحجام ليست بمقياس الرسم.</figcaption>
  </figure>`;

export const planets = (): string => `
  <section class="section" id="planets" aria-labelledby="planets-title">
    <div class="split split--planets">
      <div>
        <div class="head reveal">
          <h2 id="planets-title">ثمانية عوالم حول نجم واحد</h2>
          <p class="lead">اختر كوكبًا لتعرف حجمه ومداره وغلافه الجوي، وكم أرضًا تصطف على قطره.</p>
        </div>
        ${filters('planets', 'تصفية الكواكب', [
          { id: 'all', label: 'الكل' },
          { id: 'rocky', label: 'الكواكب الصخرية' },
          { id: 'gas', label: 'العمالقة الغازية' },
          { id: 'ice', label: 'العمالقة الجليدية' },
        ])}
        <p class="note" id="planets-note" aria-live="polite"></p>
      </div>
      ${orrery()}
    </div>
    <ul class="pgrid" id="planets-grid">${PLANETS.map(card).join('')}</ul>
  </section>`;

/** Share of the square renderer frame taken by the planet's disc; shared with planet-gl.ts. */
export const discShare = (ring: boolean | undefined): number => (ring ? 0.43 : 0.86);

const toScale = (p: Planet): string => {
  const max = 168;
  const big = p.earthRatio >= 1 ? max : max / 2.2;
  const unit = p.earthRatio >= 1 ? max / p.earthRatio : big / p.earthRatio;
  const disc = (id: string, d: number, ring?: boolean): string => {
    const size = d / discShare(ring);
    return `<span class="scale__disc" style="--d:${d.toFixed(1)}px"><img src="img/planets/thumb-${id}.webp" alt="" style="--s:${size.toFixed(1)}px" width="100" height="100"></span>`;
  };
  const sentence =
    p.id === 'earth'
      ? 'الأرض هي وحدة القياس هنا: قطرها 12,756 كم عند خط الاستواء.'
      : p.earthRatio >= 1
        ? `قطره يعادل ${trim(p.earthRatio, 2)} ضعف قطر الأرض.`
        : `قطره ${trim(p.earthRatio * 100, 1)}% من قطر الأرض.`;
  return `
    <section class="scale">
      <h3>مقارنة بحجم الأرض</h3>
      <div class="scale__row">
        <figure>${disc(p.id, p.earthRatio * unit, p.look.ring)}<figcaption>${p.name}</figcaption></figure>
        ${p.id === 'earth' ? '' : `<figure>${disc('earth', unit)}<figcaption>الأرض</figcaption></figure>`}
      </div>
      <p>${rich(sentence)}</p>
    </section>`;
};

const gases = (p: Planet): string =>
  p.gases.length === 0
    ? ''
    : `<div class="gas" role="img" aria-label="${esc(p.gases.map((g) => `${g.name} ${g.share}%`).join('، '))}">
        ${p.gases.map((g, i) => `<span class="gas__bar gas__bar--${i}" style="flex-grow:${Math.max(g.share, 1.2)}"></span>`).join('')}
      </div>
      <ul class="gas__key">${p.gases.map((g, i) => `<li class="gas__key--${i}">${esc(g.name)} ${rich(`${g.share}%`)}</li>`).join('')}</ul>`;

export const planetDetail = (p: Planet): string => {
  const at = PLANETS.indexOf(p);
  const prev = PLANETS[(at + 7) % 8] as Planet;
  const next = PLANETS[(at + 1) % 8] as Planet;
  return `
  <article class="detail detail--planet">
    <div class="detail__stage" style="--glow:${p.look.glow.map((v) => Math.round(v * 255)).join(' ')}">
      <img src="img/planets/thumb-${p.id}.webp" alt="" width="420" height="420">
      <canvas data-planet-stage="${p.id}" aria-hidden="true"></canvas>
    </div>
    <div class="detail__body">
      <p class="detail__kind">${CLASS_LABEL[p.cls]}</p>
      <h2 id="entity-title">${p.name} <bdi lang="en" dir="ltr">${p.latin}</bdi></h2>
      <p class="detail__lead">${rich(p.summary)}</p>
      ${stats(
        [
          { label: 'القطر', value: `${fmt(p.diameterKm)} كم` },
          { label: 'البعد عن الشمس', value: `${fmt(p.distanceMkm, p.distanceMkm % 1 ? 1 : 0)} مليون كم` },
          { label: 'طول اليوم', value: p.day },
          { label: 'طول السنة', value: p.year },
          { label: 'الحرارة', value: p.temperature },
          { label: 'الأقمار', value: p.moons === 0 ? 'لا أقمار' : fmt(p.moons) },
        ],
        'stats--six',
      )}
      <p class="detail__fine">${rich(`اليوم: ${p.dayNote}. الحرارة: ${p.temperatureNote}. الأقمار: ${p.moonsNote}. البعد: ${p.distanceAu} وحدة فلكية.`)}</p>
      <section><h3>الغلاف الجوي</h3><p>${rich(p.atmosphere)}</p>${gases(p)}</section>
      ${toScale(p)}
      <section><h3>ثلاث حقائق</h3><ul class="facts">${p.facts.map((f) => `<li>${rich(f)}</li>`).join('')}</ul></section>
      ${sourceLink(p.source)}
      <nav class="pager" aria-label="التنقل بين الكواكب">
        <button type="button" data-open="planet:${prev.id}">${icon('back')}<span>${thumb(prev.id, 32)}${prev.name}</span></button>
        <button type="button" data-open="planet:${next.id}"><span>${next.name}${thumb(next.id, 32)}</span>${icon('forward')}</button>
      </nav>
    </div>
  </article>`;
};
