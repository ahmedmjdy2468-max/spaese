import { NEWS, NEWS_CHECKED, NEWS_TAG, type NewsItem } from '../data/news.ts';
import { icon } from './icons.ts';
import { pageHead } from './shell.ts';
import { dateAr, esc, rich } from './text.ts';

const source = (n: NewsItem): string =>
  `<a class="news__src" href="${esc(n.source.url)}" target="_blank" rel="noopener noreferrer">المصدر: ${rich(n.source.name)}${icon('external')}</a>`;

const tags = (n: NewsItem): string => `<p class="news__tags">${n.tags.map((t) => NEWS_TAG[t]).join('، ')}</p>`;

const lead = (n: NewsItem): string => `
  <article class="lead-story" id="${n.id}" data-tags="${n.tags.join(' ')}">
    ${n.image ? `<img src="img/${n.image.src}.webp" alt="${esc(n.image.alt)}" width="1400" height="900" fetchpriority="high">` : ''}
    <div><time datetime="${n.date}">${rich(dateAr(n.date))}</time><h2>${rich(n.title)}</h2><p>${rich(n.text)}</p>${n.certainty ? `<p class="news__sure">${rich(n.certainty)}</p>` : ''}${tags(n)}${source(n)}</div>
  </article>`;

const story = (n: NewsItem): string => `
  <li class="news reveal" id="${n.id}" data-tags="${n.tags.join(' ')}">
    <time datetime="${n.date}">${rich(dateAr(n.date))}</time>
    <div><h3>${rich(n.title)}</h3><p>${rich(n.text)}</p>${n.certainty ? `<p class="news__sure">${rich(n.certainty)}</p>` : ''}${tags(n)}${source(n)}</div>
    ${n.image ? `<img src="img/${n.image.src}.webp" alt="${esc(n.image.alt)}" width="420" height="280" loading="lazy" decoding="async">` : ''}
  </li>`;

export const newsPage = (): string => {
  const [first, ...rest] = NEWS as [NewsItem, ...NewsItem[]];
  return `
  <div class="page">
    ${pageHead('الأخبار والاكتشافات', `ملخصات عربية كتبناها من البيانات الرسمية، مع تاريخ كل خبر ورابط مصدره. آخر مراجعة: ${rich(dateAr(NEWS_CHECKED))}.`)}
    <div class="chips" role="group" aria-label="تصفية الأخبار" id="news-tags">
      <button type="button" class="chip" data-tag="all" aria-pressed="true">الكل</button>
      ${Object.entries(NEWS_TAG).map(([id, label]) => `<button type="button" class="chip" data-tag="${id}" aria-pressed="false">${label}</button>`).join('')}
    </div>
    <div id="news-list">${lead(first)}<ul class="newslist">${rest.map(story).join('')}</ul></div>
    <section class="wire" aria-labelledby="wire-title">
      <div class="wire__head"><h2 id="wire-title">الآن من ناسا</h2><p id="wire-state" role="status">جارٍ جلب أحدث البيانات الصحفية</p></div>
      <p class="wire__note">عناوين تصل مباشرة من موقع ناسا بلغتها الإنجليزية دون ترجمة أو تعديل منا.</p>
      <ul id="wire-list" lang="en" dir="ltr"></ul>
      <div id="wire-actions"></div>
    </section>
  </div>`;
};

export const newsStrip = (): string => `
  <section class="section" aria-labelledby="strip-title">
    <div class="strip__head"><h2 class="headline" id="strip-title">ما الجديد فوقنا؟</h2><a class="btn btn--line" href="./news.html">كل الأخبار${icon('forward')}</a></div>
    <ul class="strip">${NEWS.slice(0, 4).map((n) => `<li class="reveal"><a href="./news.html#${n.id}"><time datetime="${n.date}">${rich(dateAr(n.date))}</time><b>${rich(n.title)}</b><span>${rich(n.source.name)}</span></a></li>`).join('')}</ul>
  </section>`;
