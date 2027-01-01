import { FALLBACK_PICTURES } from '../../data/apod-fallback.ts';
import { icon } from '../../render/icons.ts';
import { actions } from '../../render/parts.ts';
import { dateAr, esc, rich } from '../../render/text.ts';
import { fetchPictures, player, reasonOf, REASON, resized, type Picture } from '../apod-api.ts';
import { onClose, openDialog } from '../dialogs.ts';
import { $, $$ } from '../env.ts';
import { syncSaved } from '../saved.ts';

const PER_PAGE = 16;
let pictures: Picture[] = [];
let page = 0;
let at = -1;
let kind = 'all';
let busy = false;

const grid = $('#gal');
const state = $('#gal-state');
const more = $('#gal-more');
const viewer = $<HTMLDialogElement>('#viewer');
const media = $('#viewer-media');

const isVideo = (p: Picture): boolean => p.video !== null;
const shown = (): Picture[] => pictures.filter((p) => kind === 'all' || (kind === 'video') === isVideo(p));

const tile = (p: Picture, i: number): string => `
  <li class="gal__item${i % 7 === 0 ? ' gal__item--big' : ''}"><button type="button" data-at="${pictures.indexOf(p)}">
    ${p.original ? `<img src="${esc(resized(p.original, i % 7 === 0 ? 900 : 560))}" alt="${esc(p.alt)}" width="560" height="420" loading="lazy" decoding="async">` : '<span class="gal__blank"></span>'}
    ${isVideo(p) ? `<i class="gal__play">${icon('play')}</i>` : ''}
    <span class="gal__cap"><bdi lang="en" dir="ltr">${esc(p.title)}</bdi><time datetime="${esc(p.date)}">${rich(dateAr(p.date))}</time></span>
  </button></li>`;

const render = (): void => {
  const list = shown();
  grid.innerHTML = list.map(tile).join('');
  grid.setAttribute('aria-busy', 'false');
  for (const img of $$<HTMLImageElement>('img', grid)) img.addEventListener('error', () => img.replaceWith(Object.assign(document.createElement('span'), { className: 'gal__blank' })), { once: true });
  if (!list.length) grid.innerHTML = '<li class="gal__none">لا مقاطع في الأيام المحملة. حمّل أيامًا أقدم.</li>';
};

const button = (label: string, name: 'replay' | 'down'): void => {
  more.innerHTML = `<button type="button" class="btn btn--line">${icon(name)}${label}</button>`;
  $('button', more).addEventListener('click', () => void load());
};

/** The saved collection that ships with the site, in the same shape as live entries. */
const offline = (): Picture[] =>
  FALLBACK_PICTURES.map((f) => ({ date: '', title: f.title, text: f.text, credit: f.credit, alt: f.title, page: f.page, image: `img/apod/${f.id}.webp`, original: `img/apod/${f.id}.webp`, video: null }));

const load = async (): Promise<void> => {
  if (busy) return;
  busy = true;
  more.innerHTML = '<p>جارٍ التحميل</p>';
  try {
    const next = await fetchPictures(PER_PAGE, page + 1);
    if (page === 0) pictures = [];
    page += 1;
    const known = new Set(pictures.map((p) => p.date));
    pictures = [...pictures, ...next.filter((p) => !known.has(p.date))];
    state.className = 'is-live';
    state.innerHTML = rich(`مباشر من ناسا، ${dateAr(pictures[0]?.date ?? '')} وما قبله`);
    render();
    button('أيام أقدم', 'down');
  } catch (e) {
    const why = REASON[reasonOf(e)];
    state.className = '';
    if (page === 0) {
      pictures = offline();
      state.innerHTML = rich(`${why} نعرض صورًا محفوظة في الموقع إلى أن يعود الاتصال.`);
      render();
    } else state.innerHTML = rich(why);
    button('أعد المحاولة', 'replay');
  } finally {
    busy = false;
  }
};

const show = (i: number): void => {
  const p = pictures[i];
  if (!p) return;
  at = i;
  const ref = p.date ? `apod:${p.date}` : `apod:${p.page}`;
  media.innerHTML = p.video
    ? `${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt)}">` : ''}<button type="button" class="apod__play" id="viewer-play">${icon('play')}<span>شغّل الفيديو</span></button>`
    : p.image
      ? `<img src="${esc(p.original?.startsWith('https') ? resized(p.original, 2000) : p.image)}" alt="${esc(p.alt)}">`
      : '<p class="viewer__none">عمل هذا اليوم تفاعلي ولا يُعرض هنا.</p>';
  const english = p.date !== '';
  $('#viewer-text').innerHTML = `
    ${p.date ? `<p class="apod__date">${rich(dateAr(p.date))}</p>` : ''}
    <div${english ? ' lang="en" dir="ltr"' : ''}><h2 id="viewer-title">${english ? esc(p.title) : rich(p.title)}</h2><p>${english ? esc(p.text) : rich(p.text)}</p></div>
    <p class="apod__credit">الحقوق: <bdi lang="en" dir="ltr">${esc(p.credit || 'NASA')}</bdi></p>
    <p class="source"><a href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">الصفحة في موقع ناسا${icon('external')}</a></p>`;
  $('#viewer-tools').innerHTML = actions(ref, p.title, p.date ? dateAr(p.date) : 'من أرشيف ناسا', p.original ? resized(p.original, 560) : '', p.page);
  syncSaved();
  media.querySelector('#viewer-play')?.addEventListener('click', () => {
    if (!p.video) return;
    const el = player(p.video, () => (media.innerHTML = '<p class="viewer__none">تعذر تشغيل الفيديو. افتحه في موقع ناسا.</p>'));
    media.replaceChildren(el);
    el.focus();
  });
  const list = shown();
  const n = list.indexOf(p);
  $<HTMLButtonElement>('#viewer-prev').disabled = n <= 0;
  $<HTMLButtonElement>('#viewer-next').disabled = n >= list.length - 1;
  $('#viewer-text').scrollTop = 0;
};

const step = (by: number): void => {
  const list = shown();
  const next = list[list.indexOf(pictures[at] as Picture) + by];
  if (next) show(pictures.indexOf(next));
};

export const start = (): void => {
  grid.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-at]');
    if (!b) return;
    show(Number(b.dataset.at));
    openDialog(viewer, $<HTMLElement>('#viewer-next'));
  });
  $('#viewer-prev').addEventListener('click', () => step(-1));
  $('#viewer-next').addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', (e) => {
    if ((e.target as Element).matches('video')) return;
    if (e.key === 'ArrowLeft') step(1);
    if (e.key === 'ArrowRight') step(-1);
  });
  onClose(viewer, () => {
    media.replaceChildren();
    if (document.fullscreenElement) void document.exitFullscreen();
  });
  const full = $('#viewer-full');
  full.hidden = !document.fullscreenEnabled;
  full.addEventListener('click', () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void media.requestFullscreen().catch(() => undefined);
  });
  media.addEventListener('click', (e) => {
    if (document.fullscreenElement && (e.target as Element).matches('img')) void document.exitFullscreen();
  });
  const kinds = $$<HTMLButtonElement>('#gal-kind button');
  for (const b of kinds)
    b.addEventListener('click', () => {
      kind = b.dataset.kind ?? 'all';
      for (const k of kinds) k.setAttribute('aria-pressed', String(k === b));
      render();
    });
  window.addEventListener('online', () => page === 0 && void load());
  void load();
};
