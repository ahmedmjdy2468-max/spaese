import { PEOPLE, TAG_LABEL, type Person } from '../data/people.ts';
import { filters, head, milestones, sourceLink } from './parts.ts';
import { esc, rich } from './text.ts';

const card = (p: Person): string => `
  <li class="person reveal" data-tags="${p.tags.join(' ')}" data-entity="person:${p.id}">
    <div class="person__arch"><img src="img/people/${p.id}.webp" alt="${esc(p.image.alt)}" width="560" height="700" loading="lazy" decoding="async"></div>
    <h3>${p.name}</h3>
    <p>${rich(p.summary)}</p>
    <button type="button" class="cover" data-open="person:${p.id}" aria-haspopup="dialog"><span class="sr">سيرة ${p.name}</span></button>
  </li>`;

export const people = (): string => `
  <section class="section" id="pioneers" aria-labelledby="pioneers-title">
    ${head('pioneers', 'من رفعوا أبصارهم أولًا', 'رواد ركبوا الصواريخ وعلماء سافروا بالمعادلات، من بصرة القرن العاشر إلى محطة الفضاء الدولية.')}
    ${filters('people', 'تصفية الشخصيات', [
      { id: 'all', label: 'الكل' },
      { id: 'astronaut', label: TAG_LABEL.astronaut },
      { id: 'scientist', label: TAG_LABEL.scientist },
      { id: 'arab', label: TAG_LABEL.arab },
    ])}
    <ul class="people" id="people-grid">${PEOPLE.map(card).join('')}</ul>
  </section>`;

export const personDetail = (p: Person): string => `
  <article class="detail detail--person">
    <figure class="detail__portrait">
      <div class="person__arch"><img src="img/people/${p.id}.webp" alt="${esc(p.image.alt)}" width="560" height="700"></div>
      <figcaption>الصورة: <bdi lang="en" dir="ltr">${esc(p.image.credit)}</bdi></figcaption>
    </figure>
    <div class="detail__body">
      <p class="detail__kind">${p.tags.map((t) => TAG_LABEL[t]).join('، ')}</p>
      <h2 id="entity-title">${p.name} <bdi lang="en" dir="ltr">${esc(p.latin)}</bdi></h2>
      <p class="detail__fine">${rich(`${p.role}، ${p.life}`)}</p>
      <p class="detail__lead">${rich(p.bio)}</p>
      <blockquote><p>${rich(p.quote.text)}</p><footer>${rich(p.quote.note)}</footer>${sourceLink(p.quote.source)}</blockquote>
      <section><h3>محطات فارقة</h3>${milestones(p.milestones)}</section>
    </div>
  </article>`;
