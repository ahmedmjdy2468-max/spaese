import { setupAudio } from './audio.ts';
import { closeDialog, setupDialogs } from './dialogs.ts';
import { $, $$ } from './env.ts';
import { setupPage } from './page.ts';
import { setupSaved } from './saved.ts';
import { startStarfield } from './starfield.ts';

const PAGE: Record<string, () => Promise<{ start: () => void }>> = {
  home: () => import('./pages/home.ts'),
  map: () => import('./pages/map.ts'),
  atlas: () => import('./pages/atlas.ts'),
  'black-hole': () => import('./pages/black-hole.ts'),
  missions: () => import('./pages/missions.ts'),
  news: () => import('./pages/news.ts'),
  gallery: () => import('./pages/gallery.ts'),
  saved: () => import('./pages/saved.ts'),
  entity: () => import('./pages/entity.ts'),
};

const setupOpening = (): void => {
  const root = document.documentElement;
  if (!root.classList.contains('is-opening')) return;
  const veil = document.querySelector('#opening');
  const end = (): void => root.classList.remove('is-opening');
  if (!veil) return end();
  veil.addEventListener('animationend', (e) => e.target === veil && end());
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const) window.addEventListener(type, end, { once: true, passive: true });
};

let openSearch: Promise<() => void> | undefined;
const search = async (): Promise<void> => {
  const menu = $<HTMLDialogElement>('#menu');
  if (menu.open) closeDialog(menu);
  openSearch ??= import('./search.ts').then((m) => m.createSearch());
  (await openSearch)();
};

const setupSearch = (): void => {
  for (const b of $$('[data-open-search]')) b.addEventListener('click', () => void search());
  document.addEventListener('keydown', (e) => {
    const typing = (e.target as Element).matches?.('input,textarea,select');
    const slash = (e.key === '/' || e.code === 'Slash') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
    const combo = e.code === 'KeyK' && (e.ctrlKey || e.metaKey);
    if (!slash && !combo) return;
    e.preventDefault();
    void search();
  });
};

const openEntity = async (ref: string): Promise<void> => (await import('./entity.ts')).openEntity(ref);

const setupEntities = (): void => {
  document.addEventListener('click', (e) => {
    const ref = (e.target as Element).closest('[data-open]')?.getAttribute('data-open');
    if (ref) void openEntity(ref);
  });
  document.addEventListener('keydown', (e) => {
    const hit = e.target as Element;
    if ((e.key === 'Enter' || e.key === ' ') && hit.matches('g[data-open]')) {
      e.preventDefault();
      void openEntity(hit.getAttribute('data-open') ?? '');
    }
  });
};

setupOpening();
setupPage();
setupDialogs();
setupEntities();
setupSearch();
setupSaved();
setupAudio();

/** Graphics are an enhancement: a driver failure must not take the rest of the site down. */
try {
  startStarfield();
} catch (e) {
  document.documentElement.dataset.webgl = 'off';
  console.warn('The starfield is unavailable', e);
}

void PAGE[document.body.dataset.page ?? '']?.().then((m) => m.start());
