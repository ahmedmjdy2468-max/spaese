import { icon } from '../../render/icons.ts';
import { dateAr, esc, rich } from '../../render/text.ts';
import { $, $$ } from '../env.ts';

const FEED = 'https://www.nasa.gov/wp-json/wp/v2/press-release?per_page=8&_fields=date,link,title,excerpt';

const plain = (v: unknown): string => {
  const html = (v as { rendered?: unknown } | undefined)?.rendered;
  return typeof html === 'string' ? (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').replace(/\s+/g, ' ').trim() : '';
};

const nasaLink = (v: unknown): string | null => {
  try {
    const u = new URL(String(v));
    return u.protocol === 'https:' && /(^|\.)nasa\.gov$/.test(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
};

const clip = (s: string): string => (s.length <= 190 ? s : `${s.slice(0, s.lastIndexOf(' ', 187))}…`);

const load = async (): Promise<void> => {
  const state = $('#wire-state');
  const list = $('#wire-list');
  const actions = $('#wire-actions');
  state.textContent = 'جارٍ جلب أحدث البيانات الصحفية';
  actions.replaceChildren();
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(12_000) });
    if (!res.ok) throw new Error(String(res.status));
    const raw: unknown = await res.json();
    const items = (Array.isArray(raw) ? raw : []).flatMap((x: Record<string, unknown>) => {
      const url = nasaLink(x.link);
      const title = plain(x.title);
      return url && title && typeof x.date === 'string' ? [{ url, title, date: x.date, text: clip(plain(x.excerpt)) }] : [];
    });
    if (!items.length) throw new Error('Empty feed');
    list.innerHTML = items
      .map((i) => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(i.title)}</b><span>${esc(i.text)}</span></a><time datetime="${esc(i.date)}" lang="ar" dir="rtl">${rich(dateAr(i.date))}</time></li>`)
      .join('');
    state.textContent = 'مباشر من ناسا';
    state.className = 'is-live';
  } catch {
    state.className = '';
    state.textContent = navigator.onLine ? 'تعذر الوصول إلى خدمة ناسا الآن. الأخبار أعلاه محفوظة في الموقع وتعمل دون اتصال بها.' : 'لا يوجد اتصال بالإنترنت الآن.';
    actions.innerHTML = `<button type="button" class="btn btn--line">${icon('replay')}أعد المحاولة</button>`;
    $('button', actions).addEventListener('click', () => void load());
  }
};

export const start = (): void => {
  const chips = $$<HTMLButtonElement>('#news-tags button');
  const items = $$('#news-list [data-tags]');
  for (const b of chips)
    b.addEventListener('click', () => {
      const tag = b.dataset.tag ?? 'all';
      for (const c of chips) c.setAttribute('aria-pressed', String(c === b));
      for (const i of items) {
        i.hidden = tag !== 'all' && !(i.dataset.tags ?? '').split(' ').includes(tag);
        i.classList.add('is-in');
      }
    });
  const io = new IntersectionObserver(
    (e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      void load();
    },
    { rootMargin: '900px' },
  );
  io.observe($('.wire'));
};
