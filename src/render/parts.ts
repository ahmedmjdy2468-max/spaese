import type { Milestone, Source, Stat } from '../data/types.ts';
import { icon } from './icons.ts';
import { esc, rich } from './text.ts';

export const head = (id: string, title: string, lead: string): string => `
  <div class="head reveal">
    <h2 id="${id}-title">${title}</h2>
    <p class="lead">${rich(lead)}</p>
  </div>`;

export interface TabItem {
  id: string;
  label: string;
}

/** Filter buttons: they change which cards are shown, so they are toggles and not ARIA tabs. */
export const filters = (group: string, label: string, items: TabItem[]): string => `
  <div class="chips" role="group" aria-label="${esc(label)}" data-filter="${group}">
    ${items
      .map((t, i) => `<button type="button" class="chip" data-value="${t.id}" aria-pressed="${i === 0}">${esc(t.label)}</button>`)
      .join('')}
  </div>`;

export const stats = (list: Stat[], cls = ''): string => `
  <dl class="stats ${cls}">
    ${list.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${rich(s.value)}</dd></div>`).join('')}
  </dl>`;

export const milestones = (list: Milestone[]): string => `
  <ol class="miles">
    ${list.map((m) => `<li><span class="miles__when">${rich(m.when)}</span><p>${rich(m.text)}</p></li>`).join('')}
  </ol>`;

export const sourceLink = (s: Source): string =>
  `<p class="source"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${rich(s.label)}${icon('external')}</a></p>`;

export const thumb = (id: string, size = 48): string =>
  `<img class="thumb" src="img/planets/thumb-${id}.webp" alt="" width="${size}" height="${size}" loading="lazy" decoding="async">`;

/** Save and share buttons. The data attributes carry all that the saved list needs to show the entry later. */
export const actions = (ref: string, name: string, hint: string, img: string, href: string): string => {
  const data = `data-ref="${esc(ref)}" data-name="${esc(name)}" data-hint="${esc(hint)}" data-img="${esc(img)}" data-href="${esc(href)}"`;
  return `
    <button type="button" class="iconbtn" data-save aria-pressed="false" aria-label="احفظ ${esc(name)} في المفضلة" title="المفضلة" ${data}>${icon('save')}</button>
    <button type="button" class="iconbtn" data-share aria-label="شارك ${esc(name)}" title="مشاركة" ${data}>${icon('share')}</button>`;
};

export const references = (list: Source[]): string => `
  <section class="refs"><h2>المراجع</h2><ul>${list.map((s) => `<li>${sourceLink(s)}</li>`).join('')}</ul></section>`;
