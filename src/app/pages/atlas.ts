import { $, $$ } from '../env.ts';
import { closeness, fold } from '../fuzzy.ts';

const SHOWN = (n: number): string => (n === 1 ? 'جرم واحد' : n === 2 ? 'جرمان' : n <= 10 ? `${n} أجرام` : `${n} جرمًا`);

export const start = (): void => {
  const input = $<HTMLInputElement>('#atlas-find');
  const cells = $$('#atlas-grid > li').map((el) => ({ el, text: fold(el.dataset.find ?? '') }));
  const chips = $$<HTMLButtonElement>('#atlas-cats button');
  let cat = 'all';

  const apply = (): void => {
    const words = fold(input.value).split(' ').filter(Boolean);
    const inCat = cells.filter((c) => cat === 'all' || c.el.dataset.cat === cat);
    const exact = inCat.filter((c) => words.every((w) => c.text.includes(w.replace(/^ال(?=..)/, ''))));
    const hits = new Set(exact.length || !words.length ? exact : inCat.filter((c) => words.every((w) => closeness(c.text, w.replace(/^ال(?=..)/, '')) > 0)));
    const change = (): void => {
      for (const c of cells) {
        c.el.hidden = !hits.has(c);
        if (hits.has(c)) c.el.classList.add('is-in');
      }
      $('#atlas-none').hidden = hits.size > 0;
      $('#atlas-count').textContent = hits.size ? `${SHOWN(hits.size)}${!exact.length && words.length ? '، أقرب ما يشبه بحثك' : ''}` : '';
      for (const b of chips) b.setAttribute('aria-pressed', String(b.dataset.cat === cat));
    };
    change();
  };

  const pick = (next: string, write: boolean): void => {
    cat = chips.some((b) => b.dataset.cat === next) ? next : 'all';
    if (write) history.replaceState(null, '', cat === 'all' ? location.pathname : `#${cat}`);
    apply();
  };

  for (const b of chips) b.addEventListener('click', () => pick(b.dataset.cat ?? 'all', true));
  input.addEventListener('input', apply);
  $('#atlas-reset').addEventListener('click', () => {
    input.value = '';
    pick('all', true);
    input.focus();
  });
  window.addEventListener('hashchange', () => pick(location.hash.slice(1), false));
  pick(location.hash.slice(1), false);
};
