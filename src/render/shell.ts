import { footer } from './footer.ts';
import { menu, nav } from './hero.ts';
import { icon, logo } from './icons.ts';

const dialogs = (): string => `
  <dialog class="modal" id="entity" aria-labelledby="entity-title">
    <div class="modal__tools"><span id="entity-tools"></span><button type="button" class="iconbtn" data-close aria-label="أغلق النافذة">${icon('close')}</button></div>
    <div class="modal__scroll" id="entity-body"></div>
  </dialog>
  <dialog class="search" id="search" aria-label="البحث في الموسوعة">
    <div class="search__bar">
      ${icon('search')}
      <input id="search-input" type="search" placeholder="ابحث عن كوكب أو مجرة أو مهمة أو شخصية" autocomplete="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="false" aria-controls="search-list" aria-autocomplete="list" aria-label="ابحث في الموسوعة">
      <button type="button" class="iconbtn" data-close aria-label="أغلق البحث">${icon('close')}</button>
    </div>
    <p class="search__status" id="search-status" role="status"></p>
    <div class="search__list" id="search-list" role="listbox" aria-label="نتائج البحث"></div>
  </dialog>
  <p class="toast" id="toast" role="status" popover="manual"></p>`;

/** The opening plays once per session; an inline script in the head decides before first paint. */
const opening = (): string => `
  <div class="opening" id="opening" aria-hidden="true"><i></i><i></i><div>${logo()}<span>بوابة الكون</span></div></div>`;

export const shell = (id: string, body: string): string => `
  ${id === 'home' ? opening() : ''}
  <div class="nebula" aria-hidden="true"></div>
  <canvas class="stars" id="stars" aria-hidden="true"></canvas>
  ${nav(id)}
  <main id="main" tabindex="-1">${body}</main>
  ${footer()}
  ${menu(id)}
  ${dialogs()}`;

export const pageHead = (title: string, lead: string): string => `
  <header class="pagehead"><h1>${title}</h1><p class="lead">${lead}</p></header>`;
