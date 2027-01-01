import { $, $$, store } from './env.ts';

const KEY = 'cosmos-gate:saved';

export interface Saved {
  ref: string;
  name: string;
  hint: string;
  img: string;
  href: string;
}

const isSaved = (x: unknown): x is Saved =>
  typeof x === 'object' && x !== null && ['ref', 'name', 'hint', 'img', 'href'].every((k) => typeof (x as Record<string, unknown>)[k] === 'string');

export const savedList = (): Saved[] => {
  try {
    const list: unknown = JSON.parse(store.get(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter(isSaved) : [];
  } catch {
    return [];
  }
};

export const writeSaved = (list: Saved[]): boolean => store.set(KEY, JSON.stringify(list));

export const syncSaved = (): void => {
  const refs = new Set(savedList().map((s) => s.ref));
  for (const b of $$('[data-save]')) b.setAttribute('aria-pressed', String(refs.has(b.dataset.ref ?? '')));
};

let timer = 0;
export const toast = (text: string): void => {
  const el = $('#toast');
  el.textContent = text;
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover();
  clearTimeout(timer);
  timer = window.setTimeout(() => el.matches(':popover-open') && el.hidePopover(), 2600);
};

const entryOf = (b: HTMLElement): Saved => ({
  ref: b.dataset.ref ?? '',
  name: b.dataset.name ?? '',
  hint: b.dataset.hint ?? '',
  img: b.dataset.img ?? '',
  href: b.dataset.href ?? '',
});

const toggle = (b: HTMLElement): void => {
  const entry = entryOf(b);
  const list = savedList();
  const has = list.some((s) => s.ref === entry.ref);
  const ok = writeSaved(has ? list.filter((s) => s.ref !== entry.ref) : [entry, ...list]);
  syncSaved();
  toast(ok ? (has ? `أُزيل «${entry.name}» من مفضلتك` : `حُفظ «${entry.name}» في مفضلتك`) : 'متصفحك يمنع الحفظ على هذا الجهاز');
};

const share = async (b: HTMLElement): Promise<void> => {
  const { name, hint, href } = entryOf(b);
  const url = new URL(href, location.href).href;
  if (navigator.share) {
    try {
      await navigator.share({ title: `${name} | بوابة الكون`, text: hint, url });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('نُسخ الرابط');
  } catch {
    toast(`الرابط: ${url}`);
  }
};

const setupReading = (): void => {
  const button = document.querySelector<HTMLElement>('[data-reading]');
  if (!button) {
    document.documentElement.classList.remove('is-reading');
    return;
  }
  const apply = (on: boolean): void => {
    document.documentElement.classList.toggle('is-reading', on);
    button.setAttribute('aria-pressed', String(on));
  };
  apply(store.get('cosmos-gate:reading') === '1');
  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    apply(on);
    store.set('cosmos-gate:reading', on ? '1' : '0');
  });
};

export const setupSaved = (): void => {
  document.addEventListener('click', (e) => {
    const save = (e.target as Element).closest<HTMLElement>('[data-save]');
    const send = (e.target as Element).closest<HTMLElement>('[data-share]');
    if (save) toggle(save);
    if (send) void share(send);
  });
  window.addEventListener('storage', syncSaved);
  window.addEventListener('pageshow', syncSaved);
  syncSaved();
  setupReading();
};
