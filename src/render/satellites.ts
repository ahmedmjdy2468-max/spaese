import { ORBITS, SATELLITES, type OrbitBand, type Satellite } from '../data/satellites.ts';
import { head, sourceLink, stats } from './parts.ts';
import { esc, rich } from './text.ts';

export const orbitPanel = (o: OrbitBand): string => `
  <h3>${o.name}</h3>
  <p>${rich(o.text)}</p>
  ${stats([
    { label: 'الارتفاع', value: o.range },
    { label: 'مدة الدورة', value: o.period },
    { label: 'السرعة', value: o.speed },
  ])}
  <p class="detail__fine">${rich(`المثال المرسوم: ${o.example}.`)}</p>
  <ul class="uses">${o.uses.map((u) => `<li>${rich(u)}</li>`).join('')}</ul>`;

const diagram = (): string => `
  <figure class="orbits reveal">
    <div class="orbits__sky" id="orbits">
      <img class="orbits__earth" src="img/planets/thumb-earth.webp" alt="" width="420" height="420" loading="lazy">
      ${ORBITS.map((o) => `<div class="orbits__ring orbits__ring--${o.id}" data-ring="${o.id}" style="--r:${o.radius};--t:${((o.periodMin / 1436) * 60).toFixed(2)}s"><i></i></div>`).join('')}
    </div>
    <figcaption>الأبعاد والسرعات النسبية هنا بمقياس حقيقي: المدار المنخفض يكاد يلامس الأرض.</figcaption>
  </figure>`;

const card = (s: Satellite): string => `
  <li class="sat glass reveal" data-entity="satellite:${s.id}">
    <img src="img/${s.image.src}.webp" alt="${esc(s.image.alt)}" width="${s.image.w}" height="${s.image.h}" loading="lazy" decoding="async">
    <div class="sat__text">
      <h3>${s.name}</h3>
      <p>${rich(s.tagline)}</p>
      <p class="sat__orbit">${s.orbit}</p>
    </div>
    <button type="button" class="cover" data-open="satellite:${s.id}" aria-haspopup="dialog"><span class="sr">ملف ${s.name}</span></button>
  </li>`;

export const satellites = (): string => `
  <section class="section" id="satellites" aria-labelledby="satellites-title">
    <div class="split split--orbits">
      ${diagram()}
      <div>
        ${head('satellites', 'ثلاثة طوابق فوق رؤوسنا', 'ارتفاع القمر الصناعي يحدد سرعته وما يراه ومهمته. اختر مدارًا لترى الفرق.')}
        <div class="chips" role="tablist" aria-label="أنواع المدارات" data-tabs="orbit">
          ${ORBITS.map((o, i) => `<button type="button" role="tab" class="chip" id="orbit-tab-${o.id}" data-tab="${o.id}" aria-controls="orbit-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${rich(`${o.id === 'leo' ? 'المنخفض' : o.id === 'meo' ? 'المتوسط' : 'الثابت'} ${o.latin}`)}</button>`).join('')}
        </div>
        <div class="orbitpanel" id="orbit-panel" role="tabpanel" aria-labelledby="orbit-tab-leo" tabindex="0">${ORBITS[0] ? orbitPanel(ORBITS[0]) : ''}</div>
      </div>
    </div>
    <ul class="sats">${SATELLITES.map(card).join('')}</ul>
  </section>`;

export const satelliteDetail = (s: Satellite): string => `
  <article class="detail">
    <figure class="detail__photo"><img src="img/${s.image.src}.webp" alt="${esc(s.image.alt)}" width="${s.image.w}" height="${s.image.h}"><figcaption>الصورة: <bdi lang="en" dir="ltr">${esc(s.image.credit)}</bdi></figcaption></figure>
    <div class="detail__body">
      <p class="detail__kind">${s.orbit}</p>
      <h2 id="entity-title">${s.name} <bdi lang="en" dir="ltr">${esc(s.latin)}</bdi></h2>
      <p class="detail__lead">${rich(s.text)}</p>
      ${stats(s.stats)}
      <section><h3>يستحق أن تعرفه</h3><ul class="facts">${s.facts.map((f) => `<li>${rich(f)}</li>`).join('')}</ul></section>
      ${sourceLink(s.source)}
    </div>
  </article>`;
