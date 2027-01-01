import { EVENTS, TERMS, type CosmicEvent } from '../data/meteors.ts';
import { head, sourceLink, stats } from './parts.ts';
import { rich } from './text.ts';

const ART: Record<string, string> = {
  comet: `
    <defs><linearGradient id="tail" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#BFE9FF" stop-opacity=".9"/><stop offset="1" stop-color="#A855F7" stop-opacity="0"/></linearGradient><radialGradient id="coma"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#CFF0FF" stop-opacity=".8"/><stop offset="1" stop-color="#8FD3FF" stop-opacity="0"/></radialGradient></defs>
    <path d="M150 112C110 84 60 46 14 8C70 34 120 62 162 98Z" fill="url(#tail)"/>
    <path d="M152 108C104 92 52 74 4 66C60 66 116 76 160 100Z" fill="url(#tail)" opacity=".55"/>
    <circle cx="156" cy="106" r="30" fill="url(#coma)"/><path d="M149 101l8-4 7 5-1 8-8 3-7-5z" fill="#E9F7FF"/>`,
  asteroid: `
    <defs><linearGradient id="rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9A58E"/><stop offset=".55" stop-color="#5E4F49"/><stop offset="1" stop-color="#1C1420"/></linearGradient></defs>
    <path d="M58 82C54 54 78 34 106 32C138 28 160 46 162 72C166 100 146 120 116 122C84 128 62 110 58 82Z" fill="url(#rock)"/>
    <g fill="#2B2029" opacity=".55"><ellipse cx="96" cy="62" rx="13" ry="10"/><ellipse cx="132" cy="84" rx="10" ry="8"/><ellipse cx="92" cy="98" rx="7" ry="5"/><ellipse cx="128" cy="50" rx="6" ry="4"/></g>
    <g fill="none" stroke="#E6D6BE" stroke-opacity=".4" stroke-width="1.5"><path d="M85 68a13 10 0 0 0 22 1M123 89a10 8 0 0 0 17 1"/></g>
    <g fill="#7C6A5E"><circle cx="30" cy="40" r="3"/><circle cx="186" cy="118" r="4"/><circle cx="24" cy="118" r="2"/><circle cx="184" cy="30" r="2"/></g>`,
  meteoroid: `
    <g fill="url(#rock)"><path d="M98 70l13-9 15 4 5 14-9 13-16 1-10-10z"/><path d="M60 44l6-4 6 3 1 7-6 4-6-3z"/><path d="M148 108l5-3 5 3v6l-5 3-5-3z"/></g>
    <g stroke="#CBB8E8" stroke-opacity=".5" stroke-linecap="round" stroke-dasharray="1 7" stroke-width="2"><path d="M20 20L96 66M134 96L196 136"/></g>`,
  meteor: `
    <defs><linearGradient id="burn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A855F7" stop-opacity="0"/><stop offset=".6" stop-color="#F5C451" stop-opacity=".8"/><stop offset="1" stop-color="#fff"/></linearGradient><radialGradient id="flash"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#FFE7A8"/><stop offset="1" stop-color="#F5C451" stop-opacity="0"/></radialGradient></defs>
    <path d="M12 6C64 40 112 78 152 116L144 122C104 84 60 46 12 6Z" fill="url(#burn)"/>
    <circle cx="149" cy="119" r="24" fill="url(#flash)"/>
    <g stroke="#FFE7A8" stroke-width="1.5" stroke-linecap="round" opacity=".8"><path d="M120 76l-10-16M104 84l-18-6M136 92l2-16"/></g>`,
  meteorite: `
    <defs><linearGradient id="iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8C7A86"/><stop offset=".6" stop-color="#3B2F3E"/><stop offset="1" stop-color="#17101C"/></linearGradient><linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5230"/><stop offset="1" stop-color="#2A1712"/></linearGradient></defs>
    <path d="M0 116C34 106 58 112 76 122C98 132 122 130 142 118C164 108 186 110 210 116V150H0Z" fill="url(#soil)"/>
    <path d="M76 104C74 84 90 70 110 70C132 68 144 84 142 102C140 118 126 124 108 124C90 126 78 118 76 104Z" fill="url(#iron)"/>
    <g fill="#17101C" opacity=".6"><ellipse cx="98" cy="90" rx="7" ry="5"/><ellipse cx="118" cy="84" rx="5" ry="4"/><ellipse cx="124" cy="102" rx="6" ry="5"/><ellipse cx="102" cy="108" rx="5" ry="3.5"/></g>
    <g stroke="#F5C451" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M88 60c-4-6 4-10 0-16M110 58c-4-6 4-10 0-16M132 60c-4-6 4-10 0-16"/></g>`,
};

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
          <svg viewBox="0 0 210 150" aria-hidden="true" focusable="false">${ART[t.id] ?? ''}</svg>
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
