import { EVENTS, TERMS, type CosmicEvent } from '../data/meteors.ts';
import { head, sourceLink, stats } from './parts.ts';
import { rich } from './text.ts';

const AIR_TOP = 30;
const Y = (km: number): number => 40 + ((AIR_TOP - km) / AIR_TOP) * 290;

const altitude = (): string => `
  <svg class="sky" viewBox="0 0 520 380" role="img" aria-label="مقارنة ارتفاع الأحداث الأربعة فوق سطح الأرض">
    <defs>
      <linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0B2E" stop-opacity="0"/><stop offset=".6" stop-color="#3A1B63" stop-opacity=".55"/><stop offset="1" stop-color="#7A3E8C" stop-opacity=".7"/></linearGradient>
      <radialGradient id="boom"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#FFE7A8"/><stop offset=".6" stop-color="#F5C451" stop-opacity=".45"/><stop offset="1" stop-color="#F5C451" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="0" y="40" width="520" height="290" fill="url(#air)"/>
    <g class="sky__axis">
      ${[0, 10, 20, 30].map((km) => `<path d="M0 ${Y(km)}H462"/><text x="512" y="${Y(km) + 5}" direction="rtl">${km === 0 ? 'السطح' : `${km} كم`}</text>`).join('')}
    </g>
    <path class="sky__ground" d="M0 330H520V380H0Z"/>
    <g class="sky__trees">${[150, 162, 176, 190, 206, 222, 236].map((x, i) => `<path d="M${x} 330l5-${14 + (i % 3) * 4} 5 ${14 + (i % 3) * 4}z"/>`).join('')}</g>
    <path class="sky__crater" d="M290 330C306 352 384 352 400 330Z"/>
    <g class="sky__ev" data-sky="chelyabinsk"><path class="sky__path" d="M-6 72L92 ${Y(23.3)}"/><circle r="30" cx="92" cy="${Y(23.3)}" fill="url(#boom)"/><text x="92" y="${Y(23.3) + 46}">تشيليابينسك</text></g>
    <g class="sky__ev" data-sky="tunguska"><path class="sky__path" d="M96 40L196 ${Y(8)}"/><circle r="40" cx="196" cy="${Y(8)}" fill="url(#boom)"/><text x="196" y="${Y(8) - 48}">تونغوسكا</text></g>
    <g class="sky__ev" data-sky="chicxulub"><path class="sky__path" d="M236 40L345 332"/><circle r="62" cx="345" cy="332" fill="url(#boom)"/><text x="345" y="250">تشيكشولوب</text></g>
    <g class="sky__ev" data-sky="halley"><path class="sky__path sky__path--far" d="M8 16C150 4 300 4 454 20"/><circle r="5" cx="236" cy="7.5" fill="#CFF0FF"/><text x="330" y="32" direction="rtl">هالي: 63 مليون كم من هنا</text></g>
  </svg>`;

export const eventPanel = (e: CosmicEvent): string => `
  <p class="detail__kind">${e.kindLabel}</p>
  <h4>${e.name}</h4>
  <p class="event__when">${rich(e.when)}</p>
  <p>${rich(e.text)}</p>
  ${stats(e.stats)}
  <p class="event__legacy">${rich(e.legacy)}</p>
  ${sourceLink(e.source)}`;

export const meteors = (): string => `
  <section class="section" id="meteors" aria-labelledby="meteors-title">
    ${head('meteors', 'من الفضاء إلى راحة يدك', 'خمسة أسماء تختلط على كثيرين. الفرق بينها هو المكان: أين يوجد الجرم الآن، وممّ يتكوّن؟')}
    <ol class="descent reveal">
      ${TERMS.map(
        (t) => `
        <li class="descent__col descent__col--${t.id}" id="term-${t.id}">
          <img class="descent__photo" src="${{comet:'img/topics/comets.webp',asteroid:'img/topics/asteroids.webp',meteoroid:'img/topics/ceres.webp',meteor:'img/sky.webp',meteorite:'img/topics/meteorites.webp'}[t.id] ?? 'img/topics/comets.webp'}" alt="صورة حقيقية: ${t.name}" width="640" height="420" loading="lazy" decoding="async">
          <h3>${t.name} <bdi lang="en" dir="ltr">${t.latin}</bdi></h3>
          <p class="descent__place">${rich(t.place)}</p>
          <p>${rich(t.text)}</p>
          <p class="descent__size">${rich(t.size)}</p>
        </li>`,
      ).join('')}
    </ol>

    <div class="timeline glass reveal" id="timeline">
      <h3>أربعة مواعيد مع السماء</h3>
      <div class="timeline__tabs" role="tablist" aria-label="أحداث تاريخية" data-tabs="event">
        ${EVENTS.map(
          (e, i) => `<button type="button" role="tab" id="event-tab-${e.id}" data-tab="${e.id}" aria-controls="event-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="timeline__tab timeline__tab--${e.kind}"><i aria-hidden="true"></i><b>${e.name}</b><span>${rich(e.short)}</span></button>`,
        ).join('')}
      </div>
      <div class="timeline__body">
        <div class="event" id="event-panel" role="tabpanel" aria-labelledby="event-tab-chicxulub" tabindex="0">${EVENTS[0] ? eventPanel(EVENTS[0]) : ''}</div>
        <figure>${altitude()}<figcaption>ارتفاع الانفجار في كل حدث فوق سطح الأرض. المسافة الأفقية وأحجام التوهج للتوضيح فقط.</figcaption></figure>
      </div>
    </div>
  </section>`;
