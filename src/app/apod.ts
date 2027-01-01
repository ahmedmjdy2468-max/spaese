import { FALLBACK_PICTURES } from '../data/apod-fallback.ts';
import { icon } from '../render/icons.ts';
import { dateAr, esc, rich } from '../render/text.ts';
import { fetchPictures, player, reasonOf, REASON, type Failure, type Picture } from './apod-api.ts';
import { $, store } from './env.ts';

const CACHE_KEY = 'cosmos-gate:apod';
const FRESH_MS = 60 * 60 * 1000;

interface Cached {
  at: number;
  picture: Picture;
}

const cached = (): Cached | null => {
  try {
    const c = JSON.parse(store.get(CACHE_KEY) ?? 'null') as Cached | null;
    return c && typeof c.at === 'number' && typeof c.picture?.title === 'string' ? c : null;
  } catch {
    return null;
  }
};

/** NASA publishes on US Eastern time. */
const easternToday = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

const card = $('#apod');
const media = $('#apod-media');
const badge = $('#apod-badge');
const body = $('#apod-body');
const actions = $('#apod-actions');
let local = 0;
let run = 0;

const state = (name: string, text: string): void => {
  card.dataset.state = name;
  card.setAttribute('aria-busy', String(name === 'loading'));
  badge.innerHTML = rich(text);
};

const retryButton = (): string => `<button type="button" class="btn btn--line" data-apod="retry">${icon('replay')}أعد المحاولة</button>`;

const showFallback = (reason: Failure): void => {
  const p = FALLBACK_PICTURES[local % FALLBACK_PICTURES.length];
  if (!p) return;
  state('fallback', 'من مجموعتنا المحفوظة');
  media.innerHTML = `<img src="img/apod/${p.id}.webp" alt="${esc(p.title)}" width="${p.w}" height="${p.h}">`;
  body.innerHTML = `
    <p class="apod__why">${rich(`${REASON[reason]} هذه صورة مختارة من أرشيف ناسا إلى أن يعود الاتصال.`)}</p>
    <h4>${rich(p.title)}</h4>
    <p>${rich(p.text)}</p>
    <p class="apod__credit">الصورة: <bdi lang="en" dir="ltr">${esc(p.credit)}</bdi></p>`;
  actions.innerHTML = `${retryButton()}<button type="button" class="btn btn--text" data-apod="another">صورة أخرى</button><a class="btn btn--text" href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">صفحة الصورة${icon('external')}</a>`;
};

const poster = (p: Picture): string =>
  p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt)}" width="1400" height="875" data-remote>` : '<div class="apod__blank"></div>';

const showPicture = (p: Picture, mode: 'live' | 'cached'): void => {
  state(mode, mode === 'live' ? 'مباشر من ناسا' : `محفوظة من ${dateAr(p.date)}`);
  media.innerHTML = p.video
    ? `${poster(p)}<button type="button" class="apod__play" data-apod="play" data-kind="${p.video.kind}" data-src="${esc(p.video.src)}">${icon('play')}<span>شغّل الفيديو</span></button>`
    : poster(p);
  const unsupported = !p.video && !p.image;
  body.innerHTML = `
    <p class="apod__date">${rich(dateAr(p.date))}</p>
    <div lang="en" dir="ltr" class="apod__en"><h4>${esc(p.title)}</h4><div class="apod__scroll" tabindex="0" role="group" aria-label="Explanation"><p>${esc(p.text)}</p></div></div>
    ${unsupported ? '<p class="apod__why">عمل اليوم تفاعلي ولا يُعرض هنا. افتحه في موقع ناسا.</p>' : ''}
    <p class="apod__credit">الحقوق: <bdi lang="en" dir="ltr">${esc(p.credit || 'NASA')}</bdi>. النص الأصلي بالإنجليزية كما نشرته ناسا.</p>`;
  actions.innerHTML = `<a class="btn btn--line" href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">الصورة في موقع ناسا${icon('external')}</a><a class="btn btn--text" href="./gallery.html">الأيام السابقة</a>${mode === 'cached' ? retryButton() : ''}`;
  media.querySelector('[data-remote]')?.addEventListener('error', () => {
    if (!p.video) showFallback(navigator.onLine ? 'server' : 'offline');
  });
};

const load = async (force = false): Promise<void> => {
  const id = ++run;
  const saved = cached();
  if (!force && saved && Date.now() - saved.at < FRESH_MS && saved.picture.date >= easternToday()) {
    showPicture(saved.picture, 'live');
    return;
  }
  state('loading', 'جارٍ الاتصال بناسا');
  media.innerHTML = '<div class="apod__wait"></div>';
  body.innerHTML = '<div class="apod__lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
  actions.innerHTML = '';
  try {
    const [picture] = await fetchPictures(1);
    if (id !== run || !picture) return;
    store.set(CACHE_KEY, JSON.stringify({ at: Date.now(), picture } satisfies Cached));
    showPicture(picture, 'live');
  } catch (e) {
    if (id !== run) return;
    const reason = reasonOf(e);
    if (saved && reason !== 'offline') showPicture(saved.picture, 'cached');
    else showFallback(reason);
  }
};

const play = (b: HTMLElement): void => {
  const el = player({ kind: b.dataset.kind === 'file' ? 'file' : 'embed', src: b.dataset.src ?? '' }, () => showFallback('server'));
  media.replaceChildren(el);
  el.focus();
};

export const setupApod = (): void => {
  card.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-apod]');
    if (!b) return;
    if (b.dataset.apod === 'play') play(b);
    if (b.dataset.apod === 'another') {
      local += 1;
      const why = body.querySelector('.apod__why')?.innerHTML;
      showFallback('server');
      const line = body.querySelector('.apod__why');
      if (line && why) line.innerHTML = why;
      actions.querySelector<HTMLElement>('[data-apod="another"]')?.focus();
    }
    if (b.dataset.apod === 'retry') void load(true).then(() => actions.querySelector<HTMLElement>('a,button')?.focus({ preventScroll: true }));
  });
  window.addEventListener('online', () => {
    if (card.dataset.state === 'fallback') void load(true);
  });
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((x) => x.isIntersecting)) return;
      near.disconnect();
      void load();
    },
    { rootMargin: '1400px' },
  );
  near.observe(card);
};
