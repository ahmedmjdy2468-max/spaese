import { PLANETS } from '../data/planets.ts';
import { TOPICS } from '../data/topics.ts';
import { icon } from './icons.ts';

const WORLDS = TOPICS.length + PLANETS.length;

/** The home page's way into the large interactive pages. */
export const doors = (): string => `
  <section class="section doors" aria-labelledby="doors-title">
    <div class="head reveal"><h2 id="doors-title">ادخل إلى الكون</h2><p class="lead">لا تكتفِ بالقراءة. قُد الكواكب حول الشمس، وراقب الضوء وهو ينحني، وتجوّل بين السدم.</p></div>
    <a class="door door--bh reveal" href="./black-hole.html"><img src="img/topics/black-holes.webp" alt="" width="1600" height="900" loading="lazy" decoding="async"><span><b>قف على حافة ثقب أسود</b><span>محاكاة حية لمسار الضوء حول أفق الحدث</span><i class="btn btn--gold">شغّل المحاكاة${icon('forward')}</i></span></a>
    <div class="doors__two">
      <a class="door door--atlas reveal" href="./atlas.html"><img src="img/topics/carina-nebula.webp" alt="" width="1600" height="926" loading="lazy" decoding="async"><span><b>مستكشف الكون</b><span>${WORLDS} جرمًا، من الأقمار إلى المجرات</span></span></a>
      <a class="door door--map reveal" href="./solar-system.html"><svg viewBox="-200 -110 400 220" aria-hidden="true"><ellipse rx="52" ry="24"/><ellipse rx="92" ry="44"/><ellipse rx="140" ry="68"/><ellipse rx="194" ry="96"/><circle class="s" r="15"/><circle class="a" cx="45" cy="12" r="5"/><circle class="b" cx="-76" cy="-25" r="7"/><circle class="c" cx="118" cy="-36" r="13"/><circle class="d" cx="-150" cy="61" r="10"/></svg><span><b>خريطة النظام الشمسي</b><span>مواقع الكواكب الآن، وفي أي يوم تختاره</span></span></a>
    </div>
  </section>`;
