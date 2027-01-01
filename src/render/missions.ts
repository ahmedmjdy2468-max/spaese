import { AGENCIES, MISSIONS, type Agency, type Mission } from '../data/missions.ts';
import { head, milestones, sourceLink, stats } from './parts.ts';
import { esc, rich } from './text.ts';

const DIAGRAM: Record<Agency['id'], string> = {
  esa: `
    <path class="dg__path" d="M70 34H250L268 128H52Z"/>
    <path class="dg__rock" d="M132 84c-2-16 12-26 28-26s30 10 30 26-14 24-30 24-27-9-28-24z"/>
    <path class="dg__rock" d="M214 66c0-6 5-10 10-9s9 5 8 10-5 8-10 7-8-4-8-8z"/>
    <g class="dg__craft"><path d="M62 30h16v9H62z"/><path d="M44 33h16M80 33h16"/></g>
    <text x="161" y="130">ديديموس</text><text x="236" y="92">ديمورفوس</text>`,
  jaxa: `
    <circle class="dg__sun" cx="160" cy="84" r="9"/>
    <circle class="dg__orbit" cx="160" cy="84" r="38"/><circle class="dg__orbit" cx="160" cy="84" r="66"/>
    <path class="dg__path" d="M198 84C198 34 150 14 94 84"/>
    <path class="dg__path dg__path--back" d="M100 112C116 162 200 150 196 98"/>
    <circle class="dg__earth" cx="198" cy="84" r="7"/><circle class="dg__mars" cx="94" cy="84" r="6"/><circle class="dg__moon" cx="82" cy="76" r="2.5"/>
    <text x="222" y="80">الأرض</text><text x="62" y="98">المريخ</text>`,
  mbrsc: `
    <ellipse class="dg__path" cx="176" cy="82" rx="116" ry="54" transform="rotate(-12 176 82)"/>
    <circle class="dg__mars" cx="122" cy="92" r="24"/><circle class="dg__air" cx="122" cy="92" r="31"/>
    <g class="dg__craft"><path d="M276 50h13v11h-13z"/><path d="M262 55h12M291 55h12"/></g>
    <text x="122" y="146">المريخ</text><text x="266" y="36">مسبار الأمل</text>`,
};

export const agencyDiagram = (a: Agency): string =>
  `<svg class="dg" viewBox="0 0 320 168" role="img" aria-label="${esc(a.diagram)}">${DIAGRAM[a.id]}</svg>`;

const missionCard = (m: Mission): string => `
  <li class="mission mission--${m.id} glass reveal" data-entity="mission:${m.id}">
    <img src="img/${m.image.src}.webp" alt="${esc(m.image.alt)}" width="${m.image.w}" height="${m.image.h}" loading="lazy" decoding="async">
    <div class="mission__text">
      <p class="mission__years">${rich(m.years)}</p>
      <h3>${rich(m.name)}</h3>
      <p>${rich(m.tagline)}</p>
    </div>
    <button type="button" class="cover" data-open="mission:${m.id}" aria-haspopup="dialog"><span class="sr">تفاصيل ${m.name}</span></button>
  </li>`;

const agencyCard = (a: Agency): string => `
  <li class="agency glass reveal" data-entity="agency:${a.id}">
    <img class="agency__photo" src="${{esa:'img/topics/asteroids.webp',jaxa:'img/topics/ceres.webp',mbrsc:'img/planets/thumb-mars.webp'}[a.id]}" alt="صورة حقيقية مرتبطة بـ${a.name}" width="640" height="420" loading="lazy" decoding="async">
    <h3>${a.name} <bdi lang="en" dir="ltr">${a.latin}</bdi></h3>
    <p>${rich(a.tagline)}</p>
    <p class="agency__place">${rich(a.place)}</p>
    <button type="button" class="cover" data-open="agency:${a.id}" aria-haspopup="dialog"><span class="sr">ملف ${a.name}</span></button>
  </li>`;

const order = ['artemis', 'voyager-1', 'apollo-11', 'perseverance', 'voyager-2'];
const byId = (id: string): Mission => MISSIONS.find((m) => m.id === id) as Mission;

export const missions = (): string => `
  <section class="section" id="missions" aria-labelledby="missions-title">
    ${head('missions', 'ناسا والمهام الكبرى', 'من أول خطوة على القمر إلى مركبة تفصلنا عنها مسيرة يوم كامل للضوء.')}
    <article class="apod glass reveal" id="apod" aria-labelledby="apod-heading" aria-busy="true" data-state="loading">
      <div class="apod__media" id="apod-media"></div>
      <div class="apod__text">
        <div class="apod__bar"><h3 id="apod-heading">صورة اليوم من ناسا</h3><p class="apod__badge" id="apod-badge" role="status">جارٍ الاتصال بناسا</p></div>
        <div id="apod-body"></div>
        <div class="apod__actions" id="apod-actions"></div>
      </div>
    </article>
    <ul class="missions">${order.map((id) => missionCard(byId(id))).join('')}</ul>
    <h3 class="sub reveal">شركاء الرحلة حول العالم</h3>
    <ul class="agencies">${AGENCIES.map(agencyCard).join('')}</ul>
  </section>`;

export const missionDetail = (m: Mission): string => `
  <article class="detail">
    <figure class="detail__photo"><img src="img/${m.image.src}.webp" alt="${esc(m.image.alt)}" width="${m.image.w}" height="${m.image.h}"><figcaption>الصورة: <bdi lang="en" dir="ltr">${esc(m.image.credit)}</bdi></figcaption></figure>
    <div class="detail__body">
      <p class="detail__kind">${rich(`${m.years}، ${m.status}`)}</p>
      <h2 id="entity-title">${rich(m.name)} <bdi lang="en" dir="ltr">${esc(m.latin)}</bdi></h2>
      <p class="detail__lead">${rich(m.text)}</p>
      ${stats(m.stats)}
      <section><h3>محطات الرحلة</h3>${milestones(m.milestones)}</section>
      ${sourceLink(m.source)}
    </div>
  </article>`;

export const agencyDetail = (a: Agency): string => `
  <article class="detail">
    <figure class="detail__photo"><img src="${{esa:'img/topics/asteroids.webp',jaxa:'img/topics/ceres.webp',mbrsc:'img/planets/thumb-mars.webp'}[a.id]}" alt="صورة حقيقية مرتبطة بـ${a.name}" width="960" height="600"><figcaption>${rich(a.diagram)}. الصورة من ناسا.</figcaption></figure>
    <div class="detail__body">
      <p class="detail__kind">${rich(a.place)}</p>
      <h2 id="entity-title">${a.name} <bdi lang="en" dir="ltr">${a.latin}</bdi></h2>
      <p class="detail__lead">${rich(a.text)}</p>
      ${stats(a.stats)}
      <section><h3>محطات بارزة</h3>${milestones(a.milestones)}</section>
      ${sourceLink(a.source)}
    </div>
  </article>`;

