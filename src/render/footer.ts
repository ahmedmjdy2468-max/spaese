import { PAGES } from '../data/routes.ts';
import { icon, logo } from './icons.ts';
import { rich } from './text.ts';

const ext = (label: string, url: string): string =>
  `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${rich(label)}</a></li>`;

export const footer = (): string => `
  <footer class="footer">
    <div class="footer__in">
      <div class="footer__brand">
        <span class="brand">${logo()}<span>بوابة الكون</span></span>
        <p>موسوعة فضائية عربية تفاعلية، مفتوحة لكل من رفع رأسه ليلًا وتساءل.</p>
      </div>
      <nav aria-label="استكشف"><h2>استكشف</h2><ul>
        <li><a href="./#planets">الكواكب</a></li><li><a href="./#meteors">النيازك والمذنبات</a></li><li><a href="./#satellites">الأقمار الصناعية</a></li><li><a href="./#missions">ناسا والمهام</a></li><li><a href="./#pioneers">رواد الفضاء</a></li>
      </ul></nav>
      <nav aria-label="جرّب بنفسك"><h2>جرّب بنفسك</h2><ul>
        ${PAGES.map((p) => `<li><a href="./${p.path}">${p.label}</a></li>`).join('')}<li><a href="./#lab">المختبر الكوني</a></li><li><a href="./#quiz">اختبار المعرفة</a></li><li><button type="button" data-open-search aria-haspopup="dialog">البحث في الموسوعة</button></li>
      </ul></nav>
      <nav aria-label="مصادرنا"><h2>مصادرنا</h2><ul>
        ${ext('ناسا للعلوم', 'https://science.nasa.gov/')}
        ${ext('أرشيف الكواكب الخارجية', 'https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html')}
        ${ext('جداول الكواكب من ناسا', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/')}
        ${ext('وكالة الفضاء الأوروبية', 'https://www.esa.int/')}
        ${ext('موقع المحطة الدولية الآن', 'https://wheretheiss.at/')}
      </ul></nav>
    </div>
    <div class="footer__base">
      <p><strong>${rich('بوابة الكون © 2027')}</strong></p>
      <p>${rich('خرائط الكواكب من')} <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Solar System Scope</bdi></a> برخصة <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">CC BY 4.0</bdi></a>. الصور من ناسا ووكالة الفضاء الأوروبية والمرصد الأوروبي الجنوبي، وحقوق كل صورة مذكورة معها. هذا الموقع غير تابع لأي منها ولا معتمد منها.</p>
      <a class="totop" href="#home">إلى الأعلى${icon('up')}</a>
    </div>
  </footer>`;
