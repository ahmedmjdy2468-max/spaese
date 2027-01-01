import { CLASS_LABEL, PLANETS } from '../data/planets.ts';
import { TOPIC_SIZE } from '../data/topic-sizes.ts';
import { CATEGORY, TOPICS, type Category, type Topic } from '../data/topics.ts';
import { icon } from './icons.ts';
import { actions, references, stats } from './parts.ts';
import { pageHead } from './shell.ts';
import { esc, rich } from './text.ts';

const size = (id: string): [number, number] => TOPIC_SIZE[id] ?? [1600, 900];

const credit = (t: Topic): string =>
  `${t.image.art ? 'رسم أو محاكاة، لا صورة فوتوغرافية. ' : ''}الحقوق: <bdi dir="auto">${esc(t.image.credit)}</bdi>`;

/** Single objects on black sky are shown whole; wide fields fill the frame. */
const WHOLE = new Set(['sun', 'betelgeuse', 'supernovae', 'asteroids', 'ring-nebula', 'eris']);

const words = (t: Topic): number => [t.lead, ...t.sections.map((s) => s.text), ...t.facts].join(' ').split(/\s+/).length;

const minutes = (n: number): string => (n <= 1 ? 'قراءة في دقيقة' : n === 2 ? 'قراءة في دقيقتين' : `قراءة في ${n} دقائق`);

const tile = (t: Topic): string => `
  <li><a href="./topic-${t.id}.html"><img src="img/topics/${t.id}-sm.webp" alt="" width="640" height="640" loading="lazy" decoding="async"><b>${esc(t.name)}</b><span>${rich(t.tagline)}</span></a></li>`;

const EXTRA: Partial<Record<string, string>> = {
  'black-holes': `<a class="btn btn--gold" href="./black-hole.html">شغّل محاكاة الثقب الأسود${icon('forward')}</a>`,
  'sgr-a': `<a class="btn btn--gold" href="./black-hole.html">شغّل محاكاة الثقب الأسود${icon('forward')}</a>`,
  m87: `<a class="btn btn--gold" href="./black-hole.html">شغّل محاكاة الثقب الأسود${icon('forward')}</a>`,
};

export const topicPage = (t: Topic): string => {
  const [w, h] = size(t.id);
  const near = [...TOPICS.filter((x) => x.cat === t.cat && x.id !== t.id), ...TOPICS.filter((x) => x.cat !== t.cat)].slice(0, 4);
  return `
  <article class="topic" data-reader>
    <figure class="topic__hero${t.cat === 'moon' || t.cat === 'dwarf' || WHOLE.has(t.id) || w < 900 ? ' topic__hero--whole' : ''}">
      <img src="img/topics/${t.id}.webp" alt="${esc(t.image.alt)}" width="${w}" height="${h}" fetchpriority="high">
    </figure>
    <div class="topic__body">
      <p class="crumbs"><a href="./atlas.html">مستكشف الكون</a> <span aria-hidden="true">/</span> <a href="./atlas.html#${t.cat}">${CATEGORY[t.cat]}</a></p>
      <h1>${esc(t.name)} <bdi lang="en" dir="ltr">${esc(t.latin)}</bdi></h1>
      <div class="toolbar">
        <span class="toolbar__time">${minutes(Math.max(1, Math.round(words(t) / 150)))}</span>
        <button type="button" class="btn btn--text" data-reading aria-pressed="false">${icon('read')}وضع القراءة</button>
        ${actions(`topic:${t.id}`, t.name, t.tagline, `img/topics/${t.id}-sm.webp`, `./topic-${t.id}.html`)}
      </div>
      <p class="topic__credit">${credit(t)}</p>
      <p class="topic__lead">${rich(t.lead)}</p>
      ${stats(t.stats)}
      ${t.sections.map((s) => `<section><h2>${esc(s.title)}</h2><p>${rich(s.text)}</p></section>`).join('')}
      <section><h2>حقائق سريعة</h2><ul class="facts">${t.facts.map((f) => `<li>${rich(f)}</li>`).join('')}</ul></section>
      ${EXTRA[t.id] ?? ''}
      ${references(t.refs)}
    </div>
    <aside class="topic__next" aria-labelledby="next-title"><h2 id="next-title">تابع الاستكشاف</h2><ul class="tiles">${near.map(tile).join('')}</ul></aside>
  </article>`;
};

const WIDE = new Set(['andromeda', 'carina-nebula', 'milky-way', 'black-holes', 'proxima', 'trappist-1', 'mars-exploration', 'orion-nebula']);

const cell = (ref: string, cat: string, name: string, latin: string, hint: string, img: string, href: string, cls: string, find: string): string => `
  <li class="cell ${cls} reveal" data-cat="${cat}" data-find="${esc(`${name} ${latin} ${hint} ${find}`)}" data-entity="${ref}">
    <a href="${href}"><img src="${img}" alt="" width="640" height="640" loading="lazy" decoding="async"><span class="cell__text"><b>${esc(name)}</b><bdi lang="en" dir="ltr">${esc(latin)}</bdi><span>${rich(hint)}</span></span></a>
  </li>`;

export const atlasPage = (): string => {
  const cats = Object.entries(CATEGORY) as Array<[Category, string]>;
  return `
  <div class="page">
    ${pageHead('مستكشف الكون', 'من أقمار صغيرة تخفي محيطات إلى مجرات تندمج. اختر فئة أو اكتب اسمًا، وافتح أي عالم لتقرأ قصته بمراجعها.')}
    <div class="finder">
      <label class="finder__box">${icon('search')}<input type="search" id="atlas-find" placeholder="مثل: تيتان أو orion" autocomplete="off" aria-label="ابحث في مستكشف الكون" aria-controls="atlas-grid"></label>
      <div class="chips" role="group" aria-label="فئات الأجرام" id="atlas-cats">
        <button type="button" class="chip" data-cat="all" aria-pressed="true">الكل</button>
        ${cats.slice(0, 5).map(([id, label]) => `<button type="button" class="chip" data-cat="${id}" aria-pressed="false">${label}</button>`).join('')}
        <button type="button" class="chip" data-cat="planet" aria-pressed="false">الكواكب</button>
        ${cats.slice(5).map(([id, label]) => `<button type="button" class="chip" data-cat="${id}" aria-pressed="false">${label}</button>`).join('')}
      </div>
      <p class="finder__count" id="atlas-count" role="status"></p>
    </div>
    <ul class="atlas" id="atlas-grid">
      ${TOPICS.map((t) => cell(`topic:${t.id}`, t.cat, t.name, t.latin, t.tagline, WIDE.has(t.id) ? `img/topics/${t.id}.webp` : `img/topics/${t.id}-sm.webp`, `./topic-${t.id}.html`, WIDE.has(t.id) ? 'cell--wide' : '', CATEGORY[t.cat])).join('')}
      ${PLANETS.map((p) => cell(`planet:${p.id}`, 'planet', p.name, p.latin, p.epithet, `img/planets/thumb-${p.id}.webp`, `./planet-${p.id}.html`, 'cell--planet', `كوكب ${CLASS_LABEL[p.cls]}`)).join('')}
    </ul>
    <div class="empty" id="atlas-none" hidden><p>لا شيء يطابق بحثك هنا.</p><button type="button" class="btn btn--line" id="atlas-reset">اعرض كل الأجرام</button></div>
  </div>`;
};
