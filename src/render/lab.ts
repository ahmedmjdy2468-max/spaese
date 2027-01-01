import { BODIES, CRAFTS, DESTINATIONS, RATES, TRIPS, WORLDS } from '../data/lab.ts';
import { icon } from './icons.ts';
import { head, thumb } from './parts.ts';
import { fmt, rich } from './text.ts';

const field = (id: string, label: string, unit: string, min: number, max: number, value: number): string => `
  <div class="field">
    <label for="${id}">${label}</label>
    <div class="field__num"><input id="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="any" value="${value}" dir="ltr" aria-describedby="${id}-err"><span>${unit}</span></div>
    <input type="range" min="${min}" max="${max}" step="1" value="${value}" aria-label="${label}" data-for="${id}">
    <p class="field__err" id="${id}-err" role="alert"></p>
  </div>`;

const options = (on: string): string => BODIES.map((b) => `<option value="${b.id}"${b.id === on ? ' selected' : ''}>${b.name}</option>`).join('');

export const lab = (): string => `
  <section class="section" id="lab" aria-labelledby="lab-title">
    ${head('lab', 'المختبر الكوني', 'جاذبية كل عالم تغيّر وزنك، ومداره يغيّر عمرك. أدخل رقمين وشاهد نفسك في ثمانية عوالم.')}
    <div class="lab glass reveal">
      <form class="lab__form" id="lab-form" novalidate>
        ${field('lab-weight', 'وزنك على الأرض', 'كغ', 1, 500, 70)}
        ${field('lab-age', 'عمرك بسنوات الأرض', 'سنة', 0, 120, 30)}
        <p class="lab__hint">الميزان يقيس ثقلك، أما كتلتك فتبقى كما هي في كل مكان. في العمالقة الأربعة تُحسب الجاذبية عند مستوى ضغط 1 بار، إذ لا سطح صلبًا تقف عليه.</p>
      </form>
      <ul class="lab__rows" id="lab-rows">
        ${WORLDS.map(
          (w) => `
          <li data-world="${w.id}">
            ${thumb(w.id, 44)}
            <span class="lab__name">${w.name}</span>
            <span class="lab__bar" aria-hidden="true"><i></i></span>
            <span class="lab__kg" data-kg></span>
            <span class="lab__age" data-age></span>
          </li>`,
        ).join('')}
      </ul>
    </div>

    <div class="travel glass reveal">
      <div class="travel__intro">
        <h3>كم يبعد الكون حقًا؟</h3>
        <p>أطلق شعاع ضوء ومركبة في اللحظة نفسها نحو الوجهة ذاتها.</p>
      </div>
      <fieldset class="travel__pick">
        <legend>الوجهة</legend>
        <div class="chips">${DESTINATIONS.map((d, i) => `<label class="chip chip--radio"><input type="radio" name="dest" value="${d.id}"${i === 1 ? ' checked' : ''}><span>${d.name}</span></label>`).join('')}</div>
      </fieldset>
      <fieldset class="travel__pick">
        <legend>المركبة</legend>
        <div class="chips">${CRAFTS.map((c, i) => `<label class="chip chip--radio"><input type="radio" name="craft" value="${c.id}"${i === 2 ? ' checked' : ''}><span>${rich(c.name)}</span></label>`).join('')}</div>
      </fieldset>
      <div class="race" id="race">
        <div class="race__lane race__lane--light"><span class="race__who">الضوء</span><span class="race__track" aria-hidden="true"><i></i></span><output data-light-time></output></div>
        <div class="race__lane race__lane--craft"><span class="race__who" data-craft-name></span><span class="race__track" aria-hidden="true"><i></i></span><output data-craft-time></output></div>
      </div>
      <div class="travel__foot">
        <p id="race-note" aria-live="polite"></p>
        <button type="button" class="btn btn--line" id="race-go">${icon('replay')}أعد السباق</button>
      </div>
      <p class="note" id="race-assume"></p>
    </div>

    <div class="labtwo">
      <div class="sizes glass reveal">
        <h3>ضع عالمين جنبًا إلى جنب</h3>
        <div class="sizes__pick">
          <label>الأول<select id="size-a">${options('earth')}</select></label>
          <label>الثاني<select id="size-b">${options('jupiter')}</select></label>
        </div>
        <div class="sizes__view" id="size-view"></div>
        <p id="size-note" role="status"></p>
      </div>
      <div class="lightrun glass reveal">
        <h3>سابق الضوء</h3>
        <p class="lightrun__intro">حتى أسرع شيء في الكون يحتاج إلى وقت. اختر رحلة وراقب الساعة.</p>
        <div class="chips" role="group" aria-label="اختر الرحلة" id="light-trips">${TRIPS.map((t, i) => `<button type="button" class="chip" data-trip="${t.id}" aria-pressed="${i === 0}">${t.name}</button>`).join('')}</div>
        <div class="lightrun__track" id="light-track" aria-hidden="true"></div>
        <ul class="lightrun__stops" id="light-stops"></ul>
        <p class="lightrun__clock"><output id="light-clock"></output><span id="light-state" role="status"></span></p>
        <div class="lightrun__ctl">
          <button type="button" class="btn btn--gold" id="light-go">أطلق الضوء${icon('forward')}</button>
          <label>سرعة العرض<select id="light-rate">${RATES.map((r) => `<option value="${r}">${r === 1 ? 'الزمن الحقيقي' : `أسرع ${fmt(r)} مرة`}</option>`).join('')}</select></label>
        </div>
      </div>
    </div>
  </section>`;
