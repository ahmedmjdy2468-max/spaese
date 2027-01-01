import { PAGES } from '../data/routes.ts';
import { astrolabe } from './astrolabe.ts';
import { icon, logo } from './icons.ts';

export const LINKS = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'planets', label: 'الكواكب' },
  { id: 'meteors', label: 'النيازك والمذنبات' },
  { id: 'satellites', label: 'الأقمار الصناعية' },
  { id: 'missions', label: 'ناسا والمهام' },
  { id: 'pioneers', label: 'رواد الفضاء' },
  { id: 'lab', label: 'المختبر الكوني' },
];

const links = (): string => LINKS.map((l) => `<li><a href="./#${l.id}" data-nav="${l.id}">${l.label}</a></li>`).join('');
const pages = (current: string, hints: boolean): string =>
  PAGES.map((p) => `<li><a href="./${p.path}"${p.id === current ? ' aria-current="page"' : ''}>${p.label}${hints ? `<small>${p.hint}</small>` : ''}</a></li>`).join('');

export const nav = (current: string): string => `
  <a class="skip" href="#main">تخطَّ إلى المحتوى</a>
  <div class="progress" aria-hidden="true"><span id="progress"></span></div>
  <header class="nav" id="nav">
    <div class="nav__in">
      <a class="brand" href="./#home">${logo()}<span>بوابة الكون</span></a>
      <nav class="nav__links" aria-label="أقسام الموقع">
        <ul>${links()}</ul>
        <button type="button" class="nav__more${PAGES.some((p) => p.id === current) ? ' is-here' : ''}" popovertarget="explore">تجارب${icon('down')}</button>
        <div class="explore" id="explore" popover><ul>${pages(current, true)}</ul></div>
      </nav>
      <div class="nav__actions">
        <button type="button" class="iconbtn" data-open-search aria-haspopup="dialog" aria-label="ابحث في الموسوعة" title="ابحث (/)">${icon('search')}</button>
        <button type="button" class="iconbtn" data-audio aria-pressed="false" aria-label="صوت الفضاء المحيطي" title="صوت الفضاء المحيطي">${icon('mute', 'is-off')}${icon('sound', 'is-on')}</button>
        <button type="button" class="iconbtn nav__burger" data-open-menu aria-haspopup="dialog" aria-label="افتح القائمة">${icon('menu')}</button>
      </div>
    </div>
  </header>`;

export const menu = (current: string): string => `
  <dialog class="menu" id="menu" aria-label="القائمة">
    <div class="menu__top">
      <span class="brand">${logo()}<span>بوابة الكون</span></span>
      <button type="button" class="iconbtn" data-close aria-label="أغلق القائمة">${icon('close')}</button>
    </div>
    <nav aria-label="أقسام الموسوعة"><ul>${links()}</ul></nav>
    <nav aria-label="التجارب"><h2>تجارب</h2><ul>${pages(current, false)}</ul></nav>
  </dialog>`;

export const hero = (): string => `
  <section class="hero" id="home" aria-labelledby="hero-title">
    <div class="hero__art" aria-hidden="true">
      ${astrolabe()}
      <img class="hero__still" src="img/planets/thumb-hero.webp" alt="" width="900" height="900">
      <canvas class="hero__canvas" id="hero-canvas"></canvas>
    </div>
    <div class="hero__copy">
      <h1 id="hero-title">استكشف أسرار الكون <span>اللامتناهي</span></h1>
      <p>موسوعة عربية تفاعلية تأخذك من حرارة عطارد إلى حافة الفضاء بين النجوم، بأرقام من ناسا ووكالات الفضاء.</p>
      <div class="hero__cta">
        <a class="btn btn--gold" href="#planets">ابدأ الرحلة الكونية${icon('forward')}</a>
        <a class="btn btn--line" href="#apod">صورة اليوم من ناسا</a>
      </div>
    </div>
  </section>`;

export const telemetry = (): string => `
  <section class="tele glass" aria-label="قياسات كونية">
    <div class="tele__cell" data-tele="speed">
      <p class="tele__label">سرعة الأرض حول الشمس</p>
      <p class="tele__value"><bdi dir="ltr" data-v>109,000</bdi> <span>كم/س</span></p>
      <p class="tele__tag">محسوبة لهذه اللحظة</p>
    </div>
    <div class="tele__cell" data-tele="sun">
      <p class="tele__label">المسافة بين الأرض والشمس</p>
      <p class="tele__value"><bdi dir="ltr" data-v>147.10</bdi> <span>مليون كم</span></p>
      <p class="tele__tag">محسوبة لهذه اللحظة</p>
    </div>
    <div class="tele__cell" data-tele="exo">
      <p class="tele__label">كواكب مؤكدة خارج مجموعتنا</p>
      <p class="tele__value"><bdi dir="ltr" data-v>6,488</bdi> <span>كوكبًا</span></p>
      <p class="tele__tag">أرشيف ناسا، 1 يناير 2027</p>
    </div>
    <div class="tele__cell" data-tele="alt">
      <p class="tele__label">ارتفاع محطة الفضاء الدولية</p>
      <p class="tele__value"><bdi dir="ltr" data-v>420.0</bdi> <span>كم</span></p>
      <p class="tele__tag" data-iss-tag>محاكاة</p>
    </div>
    <div class="tele__cell" data-tele="vel">
      <p class="tele__label">سرعة محطة الفضاء الدولية</p>
      <p class="tele__value"><bdi dir="ltr" data-v>27,580</bdi> <span>كم/س</span></p>
      <p class="tele__tag" data-iss-tag>محاكاة</p>
    </div>
  </section>`;
