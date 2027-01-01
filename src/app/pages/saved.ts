import { icon } from '../../render/icons.ts';
import { esc, rich } from '../../render/text.ts';
import { $ } from '../env.ts';
import { savedList, writeSaved } from '../saved.ts';

const safe = (url: string): string => {
  try {
    const u = new URL(url, location.href);
    return u.protocol === 'https:' || u.origin === location.origin ? u.href : './';
  } catch {
    return './';
  }
};

const render = (): void => {
  const list = savedList();
  $('#saved-list').innerHTML = list
    .map(
      (s) => `<li><a href="${esc(safe(s.href))}">${s.img ? `<img src="${esc(safe(s.img))}" alt="" width="640" height="640" loading="lazy">` : '<span class="tiles__blank"></span>'}<b>${esc(s.name)}</b><span>${rich(s.hint)}</span></a>
      <button type="button" class="iconbtn" data-drop="${esc(s.ref)}" aria-label="أزل ${esc(s.name)}" title="أزل">${icon('trash')}</button></li>`,
    )
    .join('');
  $('#saved-none').hidden = list.length > 0;
  $('#saved-actions').innerHTML = list.length > 1 ? `<button type="button" class="btn btn--line" data-clear>${icon('trash')}أفرغ المفضلة</button>` : '';
};

export const start = (): void => {
  render();
  $('#main').addEventListener('click', (e) => {
    const drop = (e.target as Element).closest<HTMLElement>('[data-drop]')?.dataset.drop;
    const clear = (e.target as Element).closest<HTMLElement>('[data-clear]');
    if (drop) writeSaved(savedList().filter((s) => s.ref !== drop));
    if (clear) {
      if (clear.dataset.clear !== 'sure') {
        clear.dataset.clear = 'sure';
        clear.textContent = 'اضغط مرة أخرى للتأكيد';
        return;
      }
      writeSaved([]);
    }
    if (drop || clear) {
      render();
      $('#main').focus({ preventScroll: true });
    }
  });
  window.addEventListener('storage', render);
  window.addEventListener('pageshow', render);
};
