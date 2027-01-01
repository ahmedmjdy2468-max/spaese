import { CATALOG, type Entry } from '../data/catalog.ts';
import { hrefOf, PAGES } from '../data/routes.ts';
import { esc, rich } from '../render/text.ts';
import { closeDialog, onClose, openDialog } from './dialogs.ts';
import { $, $$, reduced } from './env.ts';
import { closeness, fold } from './fuzzy.ts';

interface Item extends Entry {
  keys: string[];
}

const INDEX: Item[] = CATALOG.map((e) => ({ ...e, keys: [fold(e.name), fold(e.latin), fold(e.extra), fold(e.hint), fold(e.group)] }));

const WEIGHT = [100, 90, 70, 20, 30];

/** Zero means no match. `loose` also accepts misspelled words, at a lower score. */
const score = (it: Item, words: string[], loose: boolean): number => {
  let total = 0;
  for (const w of words) {
    const bare = w.startsWith('ال') && w.length > 4 ? w.slice(2) : w;
    let best = 0;
    it.keys.forEach((key, i) => {
      const weight = WEIGHT[i] ?? 0;
      const starts = key === w ? 1.5 : key.split(' ').some((p) => p.startsWith(w) || p.replace(/^ال/, '').startsWith(bare)) ? 1 : 0;
      let share = starts || (bare.length > 2 && key.includes(bare) ? 0.5 : 0);
      if (!share && loose && i < 3) share = 0.45 * closeness(key, bare);
      best = Math.max(best, weight * share);
    });
    if (!best) return 0;
    total += best;
  }
  return total;
};

const search = (words: string[]): { found: Array<{ it: Item; s: number }>; loose: boolean } => {
  for (const loose of [false, true]) {
    const found = INDEX.map((it) => ({ it, s: score(it, words, loose) })).filter((x) => x.s > 0);
    if (found.length) return { found: found.sort((a, b) => b.s - a.s).slice(0, loose ? 8 : 40), loose };
  }
  return { found: [], loose: false };
};

/** Marks the matched letters although matching runs on folded text: folding never changes length per letter. */
const highlight = (name: string, words: string[]): string => {
  const letters = [...name];
  const folded = letters.map((c) => fold(c) || ' ').join('');
  if (folded.length !== letters.length) return rich(name);
  const on = new Array<boolean>(letters.length).fill(false);
  for (const w of words) {
    const at = folded.indexOf(w);
    if (at >= 0) on.fill(true, at, at + w.length);
  }
  const first = on.indexOf(true);
  if (first < 0) return rich(name);
  const last = on.lastIndexOf(true) + 1;
  return `${esc(letters.slice(0, first).join(''))}<mark>${esc(letters.slice(first, last).join(''))}</mark>${esc(letters.slice(last).join(''))}`;
};

const pagePath = (id: string): string => `./${PAGES.find((p) => p.id === id)?.path ?? ''}`;

const SUGGESTED = ['page:map', 'topic:black-holes', 'planet:saturn', 'topic:andromeda', 'mission:artemis', 'satellite:jwst', 'person:ibn-al-haytham'];

const resultsText = (n: number): string => (n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : n <= 10 ? `${n} نتائج` : `${n} نتيجة`);

/** Wires the search dialog once and returns the function that opens it. */
export const createSearch = (): (() => void) => {
  const dialog = $<HTMLDialogElement>('#search');
  const input = $<HTMLInputElement>('#search-input');
  const list = $('#search-list');
  const status = $('#search-status');
  let active = -1;

  const options = (): HTMLElement[] => $$('[role="option"]', list);

  const activate = (i: number): void => {
    const all = options();
    active = all.length ? (i + all.length) % all.length : -1;
    all.forEach((o, n) => o.setAttribute('aria-selected', String(n === active)));
    const at = all[active];
    if (at) {
      input.setAttribute('aria-activedescendant', at.id);
      at.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };

  const row = (it: Item, i: number, words: string[]): string => `
    <div role="option" id="hit-${i}" class="hit" data-ref="${it.ref}" aria-selected="false">
      <span class="hit__pic hit__pic--${it.kind}">${it.img ? `<img src="${it.img}" alt="" width="44" height="44">` : ''}</span>
      <span class="hit__text"><b>${highlight(it.name, words)}</b><span>${rich(it.hint)}</span></span>
    </div>`;

  const render = (): void => {
    const words = fold(input.value).split(' ').filter(Boolean);
    const { found, loose } = words.length
      ? search(words)
      : { found: SUGGESTED.flatMap((ref) => INDEX.filter((x) => x.ref === ref).map((it) => ({ it, s: 1 }))), loose: false };
    input.setAttribute('aria-expanded', String(found.length > 0));
    if (!found.length) {
      status.textContent = '';
      list.innerHTML = `<p class="search__none">لا نتيجة لعبارة «${esc(input.value.trim())}». جرّب اسم كوكب أو مجرة أو مهمة، بالعربية أو الإنجليزية.</p>`;
      activate(-1);
      return;
    }
    let i = 0;
    if (!words.length) {
      status.textContent = 'اقتراحات للبداية';
      list.innerHTML = found.map((x) => row(x.it, i++, words)).join('');
    } else {
      status.innerHTML = loose ? 'لا تطابق تام. هل تقصد إحدى هذه؟' : rich(resultsText(found.length));
      const groups = new Map<string, typeof found>();
      for (const f of found) groups.set(f.it.group, [...(groups.get(f.it.group) ?? []), f]);
      list.innerHTML = [...groups]
        .map(([name, hits]) => `<div role="group" aria-label="${name}"><p class="search__group" aria-hidden="true">${name}</p>${hits.map((x) => row(x.it, i++, words)).join('')}</div>`)
        .join('');
    }
    list.scrollTop = 0;
    activate(0);
  };

  const go = (ref: string): void => {
    const [kind, id = ''] = ref.split(':');
    const target = document.querySelector<HTMLElement>(kind === 'event' ? '#timeline' : `#term-${id}`);
    if ((kind !== 'event' && kind !== 'term') || !target) {
      location.href = kind === 'page' ? pagePath(id) : hrefOf(ref);
      return;
    }
    closeDialog(dialog, false);
    if (kind === 'event') document.querySelector<HTMLElement>(`#event-tab-${id}`)?.click();
    target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: kind === 'event' ? 'start' : 'center' });
    target.classList.remove('is-flash');
    void target.offsetWidth;
    target.classList.add('is-flash');
  };

  const open = (): void => {
    if (dialog.open) return;
    const menu = $<HTMLDialogElement>('#menu');
    if (menu.open) closeDialog(menu);
    input.value = '';
    openDialog(dialog, input);
    render();
  };

  onClose(dialog, () => list.replaceChildren());
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      activate(active + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeDialog(dialog);
    } else if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      const ref = options()[active]?.dataset.ref;
      if (ref) go(ref);
    }
  });
  list.addEventListener('pointermove', (e) => {
    const at = options().indexOf((e.target as Element).closest('[role="option"]') as HTMLElement);
    if (at >= 0 && at !== active) activate(at);
  });
  list.addEventListener('click', (e) => {
    const ref = (e.target as Element).closest<HTMLElement>('[data-ref]')?.dataset.ref;
    if (ref) go(ref);
  });
  return open;
};
