import { MISSIONS } from '../data/missions.ts';
import { PLANETS } from '../data/planets.ts';
import { SATELLITES } from '../data/satellites.ts';
import { icon } from './icons.ts';
import { actions, filters } from './parts.ts';
import { pageHead } from './shell.ts';
import { esc, fmt, rich, trim } from './text.ts';

/** The Sun drawn as a 22 cm football; every other size and distance follows from that one ratio. */
const BALL_M = 0.22;
const SUN_KM = 1_391_400;

const walk = (): string =>
  PLANETS.map((p) => {
    const mm = (p.diameterKm / SUN_KM) * BALL_M * 1000;
    const metres = ((p.distanceMkm * 1e6) / SUN_KM) * BALL_M;
    return `<li><img src="img/planets/thumb-${p.id}.webp" alt="" width="56" height="56" loading="lazy"><b>${p.name}</b><span>${rich(`حبة قطرها ${trim(mm, 1)} مم`)}</span><span>${rich(`على بعد ${fmt(metres)} مترًا`)}</span><i style="--w:${((p.distanceMkm / 4515) * 100).toFixed(2)}%"></i></li>`;
  }).join('');

export const mapPage = (): string => `
  <div class="map" id="map">
    <h1 class="map__title">خريطة النظام الشمسي</h1>
    <canvas id="map-canvas" tabindex="0" role="application" aria-label="خريطة تفاعلية للنظام الشمسي. استخدم الأسهم للتحريك، وعلامتي الزائد والناقص للتكبير والتصغير، أو اختر كوكبًا من القائمة."></canvas>
    <p class="map__hint" id="map-hint" aria-hidden="true"></p>
    <div class="map__planets" role="group" aria-label="اختر جرمًا" id="map-planets">
      <button type="button" data-body="sun" aria-pressed="false"><i class="sundot"></i>الشمس</button>
      ${PLANETS.map((p) => `<button type="button" data-body="${p.id}" aria-pressed="false"><img src="img/planets/thumb-${p.id}.webp" alt="" width="32" height="32">${p.name}</button>`).join('')}
    </div>
    <div class="map__zoom" role="group" aria-label="التكبير">
      <button type="button" class="iconbtn" data-zoom="in" aria-label="كبّر">${icon('plus')}</button>
      <button type="button" class="iconbtn" data-zoom="out" aria-label="صغّر">${icon('minus')}</button>
      <button type="button" class="iconbtn" data-zoom="fit" aria-label="اعرض النظام كله" title="اعرض النظام كله">${icon('full')}</button>
    </div>
    <div class="map__bar">
      <button type="button" class="iconbtn map__play" id="map-play" aria-pressed="true" aria-label="الحركة">${icon('pause', 'is-on')}${icon('play', 'is-off')}</button>
      <div class="map__date"><output id="map-date"></output><button type="button" class="btn btn--text" id="map-now">عُد إلى الآن</button></div>
      <label class="map__speed"><span>السرعة: <b id="map-speed-text"></b></span><input type="range" id="map-speed" min="0" max="5" step="1" value="2"></label>
      <div class="map__modes" role="group" aria-label="طريقة العرض">
        <button type="button" class="chip" id="map-scale" aria-pressed="false">المسافات الحقيقية</button>
        <button type="button" class="chip" id="map-top" aria-pressed="false">من الأعلى</button>
        <button type="button" class="chip" id="map-simple" aria-pressed="false">وضع مبسط</button>
      </div>
    </div>
    <aside class="map__panel glass" id="map-panel" aria-live="off" hidden></aside>
  </div>
  <section class="section" aria-labelledby="map-about">
    <h2 class="headline" id="map-about">ما الحقيقي في هذه الخريطة؟</h2>
    <div class="twocol">
      <div><h3>محسوب بدقة</h3><p>موقع كل كوكب على مداره، وشكل المدار الإهليلجي، وسرعته وبعده في التاريخ المعروض، من العناصر المدارية التي ينشرها مختبر الدفع النفاث. الحساب صالح بين عامي ${rich('1800 و2050')}.</p></div>
      <div><h3>مبسّط للوضوح</h3><p>أحجام الكواكب مكبرة آلاف المرات، وإلا لما رأيتها. وفي العرض الافتراضي المسافات مضغوطة، فاضغط «المسافات الحقيقية» لترى النسب الفعلية. ونُظهر المدارات كلها في مستوى واحد، مع أنها تميل قليلًا.</p></div>
    </div>
    <p class="source"><a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener noreferrer">مختبر الدفع النفاث: مواقع الكواكب التقريبية${icon('external')}</a></p>
  </section>
  <section class="section" aria-labelledby="walk-title">
    <h2 class="headline" id="walk-title">لو كانت الشمس كرة قدم</h2>
    <p class="lead">ضع كرة قدم في مدخل الحي وامشِ. هذه أحجام الكواكب والمسافات التي ستقطعها لتصل إليها، بالمقياس نفسه.</p>
    <ol class="walk">${walk()}</ol>
    <p class="note">${rich(`على هذا المقياس يقع أقرب نجم آخر على بعد نحو ${fmt(Math.round(((4.2465 * 9.4607e12) / SUN_KM) * (BALL_M / 1000) / 100) * 100)} كم.`)}</p>
  </section>`;

const control = (id: string, label: string, min: number, max: number, step: number, value: number): string =>
  `<label class="ctl"><span>${label} <output id="${id}-out"></output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

export const blackHolePage = (): string => `
  <div class="bh" id="bh">
    <img class="bh__still" src="img/topics/black-holes.webp" alt="" width="1600" height="900">
    <canvas id="bh-canvas" role="img" aria-label="محاكاة ثقب أسود: دائرة مظلمة يحيط بها قرص غاز متوهج يظهر جزؤه الخلفي مقوسًا فوقها بسبب انحناء الضوء"></canvas>
    <div class="bh__copy"><h1>قف على حافة ثقب أسود</h1><p>محاكاة تتبع مسار الضوء حول ثقب أسود لا يدور. اسحب المشهد لتغير زاوية نظرك.</p></div>
    <div class="bh__panel glass">
      ${control('bh-tilt', 'زاوية النظر', 1, 89, 1, 80)}
      ${control('bh-dist', 'المسافة', 9, 32, 0.5, 23)}
      <div class="bh__toggles" role="group" aria-label="عناصر المشهد">
        <button type="button" class="chip" data-bh="lens" aria-pressed="true">انحناء الضوء</button>
        <button type="button" class="chip" data-bh="doppler" aria-pressed="true">أثر دوبلر</button>
        <button type="button" class="chip" data-bh="disc" aria-pressed="true">قرص الغاز</button>
      </div>
      <p class="bh__say" id="bh-say" role="status"></p>
      <button type="button" class="btn btn--text" id="bh-pause" aria-pressed="false">${icon('pause')}<span>أوقف الحركة</span></button>
    </div>
  </div>
  <p class="fallback" id="bh-off" hidden>متصفحك لا يدعم الرسم ثلاثي الأبعاد، لذلك تظهر هنا لقطة ثابتة من المحاكاة. بقية الصفحة تعمل كاملة.</p>

  <section class="section" aria-labelledby="ray-title">
    <div class="split split--ray">
      <div>
        <h2 class="headline" id="ray-title">أطلق شعاع ضوء</h2>
        <p class="lead">مرّر شعاعًا قرب الثقب. كلما اقترب انحنى أكثر، وعند حد معين لا يعود.</p>
        ${control('ray-b', 'أقرب مسافة يستهدفها الشعاع', 1, 8, 0.05, 3.4)}
        <p class="ray__say" id="ray-say" role="status"></p>
      </div>
      <svg class="ray" viewBox="-10 -7 20 14" role="img" aria-label="مسار شعاع ضوء قرب ثقب أسود">
        <circle class="ray__isco" r="3"/><circle class="ray__ph" r="1.5"/><circle class="ray__bh" r="1"/>
        <g id="ray-fan"></g><path id="ray-path"/>
        <text x="0" y="3.75">أقرب مدار ثابت للغاز</text><text x="0" y="2.25">كرة الضوء</text>
      </svg>
    </div>
  </section>

  <section class="section" aria-labelledby="mass-title">
    <h2 class="headline" id="mass-title">كم يبلغ حجمه؟</h2>
    <p class="lead">حجم أفق الحدث يتبع الكتلة مباشرة: ضاعف الكتلة يتضاعف قطره. اختر ثقبًا وقارن.</p>
    <div class="chips" role="group" aria-label="اختر كتلة" id="bh-mass">
      <button type="button" class="chip" data-mass="1" aria-pressed="false">كتلة الشمس</button>
      <button type="button" class="chip" data-mass="9.6" aria-pressed="false">${rich('Gaia BH1')}</button>
      <button type="button" class="chip" data-mass="4000000" aria-pressed="true">الرامي أ*</button>
      <button type="button" class="chip" data-mass="6500000000" aria-pressed="false">ثقب مسييه 87</button>
    </div>
    <dl class="stats" id="bh-stats"></dl>
    <p class="note" id="bh-compare"></p>
  </section>

  <section class="section" aria-labelledby="parts-title">
    <h2 class="headline" id="parts-title">ماذا ترى في المشهد؟</h2>
    <dl class="terms">
      <div><dt>الجاذبية</dt><dd>الكتلة تحني المكان والزمان حولها، والأجسام والضوء تتبع هذا الانحناء. الثقب الأسود كتلة مضغوطة إلى حد يجعل الانحناء بلا مخرج.</dd></div>
      <div><dt>أفق الحدث</dt><dd>حد لا رجعة بعده، وليس سطحًا. لو عبرته مركبة قرب ثقب هائل فقد لا يلاحظ طاقمها شيئًا مميزًا في تلك اللحظة، لكن كل الطرق بعدها تقود إلى الداخل.</dd></div>
      <div><dt>الظل</dt><dd>الدائرة السوداء التي تراها أوسع من الأفق بنحو ${rich('2.6')} مرة، لأن الثقب يلتقط كل ضوء يمر قريبًا منه.</dd></div>
      <div><dt>قرص التراكم</dt><dd>غاز يدور بسرعة قريبة من سرعة الضوء، يحتك بعضه ببعض فيسخن ويتوهج. الضوء يأتي من القرص، لا من الثقب.</dd></div>
      <div><dt>القوس فوق الظل</dt><dd>هو الجزء الخلفي من القرص. ينحني ضوؤه حول الثقب فيبدو مرتفعًا فوقه ومنخفضًا تحته معًا. أوقف «انحناء الضوء» لتراه يختفي.</dd></div>
      <div><dt>جانب أسطع من الآخر</dt><dd>الغاز المقترب منا يبدو أشد سطوعًا، والمبتعد يخفت. هذا أثر دوبلر النسبي.</dd></div>
    </dl>
  </section>

  <section class="section" aria-labelledby="truth-title">
    <h2 class="headline" id="truth-title">بين الحقيقة والمحاكاة</h2>
    <div class="twocol">
      <div><h3>مبني على الفيزياء</h3><ul class="facts">
        <li>مسارات الضوء من معادلات النسبية العامة لثقب لا يدور (حل شفارتزشيلد).</li>
        <li>نصف قطر كرة الضوء مرة ونصف نصف قطر الأفق، والحافة الداخلية للقرص ثلاثة أضعافه.</li>
        <li>خلفية السماء صورة حقيقية لدرب التبانة، وما تراه من تشوهها هو عدسة الجاذبية.</li>
      </ul></div>
      <div><h3>مبسّط أو فني</h3><ul class="facts">
        <li>الثقوب الحقيقية تدور على الأرجح، والدوران يشوه الظل ويقرّب حافة القرص.</li>
        <li>لون القرص اختيار فني. قرص ثقب نجمي يشع أساسًا بأشعة سينية لا تراها العين.</li>
        <li>نسيج الغاز وحركته رسم إجرائي، لا محاكاة للسوائل والمجالات المغناطيسية، وقد أبطأنا الزمن لتتابعه.</li>
        <li>لم يصور أحد ثقبًا أسود بهذه الدقة. الصور الحقيقية الوحيدة حلقتان ضبابيتان من تلسكوب أفق الحدث.</li>
      </ul></div>
    </div>
    <ul class="tiles tiles--two">
      <li><a href="./topic-m87.html"><img src="img/topics/m87-sm.webp" alt="" width="640" height="640" loading="lazy"><b>الصورة الحقيقية الأولى</b><span>ثقب مسييه 87، أبريل ${rich('2019')}</span></a></li>
      <li><a href="./topic-sgr-a.html"><img src="img/topics/sgr-a-sm.webp" alt="" width="640" height="640" loading="lazy"><b>ثقبنا في مركز المجرة</b><span>الرامي أ*، مايو ${rich('2022')}</span></a></li>
    </ul>
    <p class="source"><a href="https://science.nasa.gov/universe/black-holes/anatomy/" target="_blank" rel="noopener noreferrer">ناسا: تشريح الثقب الأسود${icon('external')}</a></p>
  </section>`;

export const galleryPage = (): string => `
  <div class="page">
    ${pageHead('معرض صور ناسا', 'كل يوم صورة أو مقطع يختاره فلكيون ويشرحونه، منذ عام 1995. هذه أحدثها كما تصل من ناسا.')}
    <div class="gal__bar">
      <p id="gal-state" role="status">جارٍ الاتصال بناسا</p>
      <div class="chips" role="group" aria-label="نوع المادة" id="gal-kind">
        <button type="button" class="chip" data-kind="all" aria-pressed="true">الكل</button>
        <button type="button" class="chip" data-kind="image" aria-pressed="false">صور</button>
        <button type="button" class="chip" data-kind="video" aria-pressed="false">فيديو</button>
      </div>
    </div>
    <ul class="gal" id="gal" aria-busy="true">${'<li class="gal__wait"></li>'.repeat(8)}</ul>
    <div class="gal__more" id="gal-more"></div>
    <p class="note">الشروح والعناوين بالإنجليزية كما نشرتها ناسا. بعض الصور محفوظة الحقوق لأصحابها، واسم صاحب الحق يظهر مع كل صورة.</p>
  </div>
  <dialog class="viewer" id="viewer" aria-labelledby="viewer-title">
    <div class="viewer__media" id="viewer-media"></div>
    <div class="viewer__tools"><span id="viewer-tools"></span><button type="button" class="iconbtn" id="viewer-full" aria-label="ملء الشاشة" title="ملء الشاشة">${icon('full')}</button><button type="button" class="iconbtn" data-close aria-label="أغلق العارض">${icon('close')}</button></div>
    <button type="button" class="iconbtn viewer__prev" id="viewer-prev" aria-label="الأحدث">${icon('back')}</button>
    <button type="button" class="iconbtn viewer__next" id="viewer-next" aria-label="الأقدم">${icon('forward')}</button>
    <div class="viewer__text" id="viewer-text" tabindex="0"></div>
  </dialog>`;

interface Row {
  ref: string;
  name: string;
  latin: string;
  year: number;
  goal: string;
  status: string;
  state: 'active' | 'done' | 'next';
  img: string;
  alt: string;
  deed: string;
}

const MISSION_ROWS: Row[] = [
  { ref: 'mission:apollo-11', year: 1969, goal: 'إنزال إنسان على القمر وإعادته سالمًا.', state: 'done', status: 'اكتملت في 24 يوليو 1969', deed: 'أول خطوة بشرية على عالم آخر و21.5 كغ من العينات.' },
  { ref: 'mission:voyager-2', year: 1977, goal: 'زيارة الكواكب العملاقة ثم دراسة الفضاء بين النجمي.', state: 'active', status: 'تعمل', deed: 'المركبة الوحيدة التي زارت أورانوس ونبتون.' },
  { ref: 'mission:voyager-1', year: 1977, goal: 'دراسة المشتري وزحل ثم الفضاء بين النجمي.', state: 'active', status: 'تعمل، وعادت بياناتها العلمية في 19 ديسمبر 2026', deed: 'أول مركبة تبلغ مسافة يوم ضوئي عن الأرض.' },
  { ref: 'satellite:hubble', year: 1990, goal: 'رصد الكون بالضوء المرئي وفوق البنفسجي من فوق الغلاف الجوي.', state: 'active', status: 'يعمل بجيروسكوب واحد، ونُشرت له نتائج في 24 ديسمبر 2026', deed: 'ساعد في قياس عمر الكون واكتشاف تسارع توسعه.' },
  { ref: 'mission:perseverance', year: 2020, goal: 'البحث عن آثار حياة قديمة على المريخ وجمع عينات.', state: 'active', status: 'تعمل على سطح المريخ', deed: 'أطول مسافة قيادة على عالم آخر.' },
  { ref: 'satellite:jwst', year: 2021, goal: 'رصد أولى المجرات وأغلفة الكواكب الخارجية بالأشعة تحت الحمراء.', state: 'active', status: 'يعمل، ونُشرت له نتائج في 18 ديسمبر 2026', deed: 'أقوى دليل حتى الآن على نجوم الجيل الأول.' },
  { ref: 'mission:artemis', year: 2022, goal: 'إعادة البشر إلى القمر وبناء وجود دائم عليه.', state: 'next', status: 'أرتميس 3 في اختبارات ما قبل الإطلاق، والهبوط مخطط مع أرتميس 4 عام 2028', deed: 'حملت أربعة رواد حول القمر في أبريل 2026.' },
].map((r) => {
  const [kind, id] = r.ref.split(':');
  const src = kind === 'mission' ? MISSIONS.find((m) => m.id === id) : SATELLITES.find((s) => s.id === id);
  if (!src) throw new Error(`Unknown mission ${r.ref}`);
  return { ...r, name: src.name, latin: src.latin, img: `img/${src.image.src}.webp`, alt: src.image.alt } as Row;
});

export const missionsPage = (): string => `
  <div class="page">
    ${pageHead('مركز المهمات', 'سبع رحلات غيرت ما نعرفه عن الكون: لماذا انطلقت، وماذا أنجزت، وأين هي اليوم. الحالات مراجعة في 1 يناير 2027.'.replace('1 يناير 2027', rich('1 يناير 2027')))}
    ${filters('ops', 'تصفية المهمات', [{ id: 'all', label: 'الكل' }, { id: 'active', label: 'تعمل الآن' }, { id: 'next', label: 'قيد التحضير' }, { id: 'done', label: 'اكتملت' }])}
    <ol class="ops" id="ops-grid">
      ${MISSION_ROWS.map(
        (r) => `
      <li class="op reveal" data-state="${r.state}">
        <p class="op__year">${rich(String(r.year))}</p>
        <img src="${r.img}" alt="${esc(r.alt)}" width="640" height="420" loading="lazy" decoding="async">
        <div class="op__text">
          <h2>${rich(r.name)} <bdi lang="en" dir="ltr">${esc(r.latin)}</bdi></h2>
          <p class="op__status op__status--${r.state}">${rich(r.status)}</p>
          <dl><div><dt>الهدف</dt><dd>${rich(r.goal)}</dd></div><div><dt>أبرز إنجاز</dt><dd>${rich(r.deed)}</dd></div></dl>
          <div class="op__go"><a class="btn btn--line" href="./${r.ref.replace(':', '-')}.html">الملف الكامل${icon('forward')}</a>${actions(r.ref, r.name, r.deed, r.img, `./${r.ref.replace(':', '-')}.html`)}</div>
        </div>
      </li>`,
      ).join('')}
    </ol>
  </div>`;

export const savedPage = (): string => `
  <div class="page">
    ${pageHead('مفضلتي', 'ما تحفظه يبقى على هذا الجهاز وحده، ولا نرسله إلى أي مكان.')}
    <ul class="tiles tiles--saved" id="saved-list"></ul>
    <div class="empty" id="saved-none" hidden><p>لم تحفظ شيئًا بعد. اضغط علامة الحفظ في أي صفحة أو نافذة ليظهر هنا.</p><a class="btn btn--gold" href="./atlas.html">ابدأ من مستكشف الكون${icon('forward')}</a></div>
    <div id="saved-actions"></div>
  </div>`;

/** Wraps a dialog article so that the same content also works as a full page. */
export const entityPage = (ref: string, name: string, hint: string, img: string, back: { href: string; label: string }, article: string): string => `
  <div class="page page--entity" data-reader>
    <div class="entity__top">
      <p class="crumbs"><a href="${back.href}">${back.label}</a></p>
      <div class="toolbar"><button type="button" class="btn btn--text" data-reading aria-pressed="false">${icon('read')}وضع القراءة</button>${actions(ref, name, hint, img, `./${ref.replace(':', '-')}.html`)}</div>
    </div>
    ${article
      .replace(/<h2 id="entity-title">([\s\S]*?)<\/h2>/, '<h1>$1</h1>')
      .replace(/<h3>/g, '<h2 class="h3">')
      .replace(/<\/h3>/g, '</h2>')
      .replace(/<button type="button" data-open="(\w+):([\w-]+)">([\s\S]*?)<\/button>/g, '<a href="./$1-$2.html">$3</a>')}
  </div>`;

export const notFoundPage = (): string => `
  <div class="page"><div class="empty empty--tall"><h1>خرجنا عن المدار</h1><p>هذه الصفحة غير موجودة، أو تغير عنوانها.</p><a class="btn btn--gold" href="./">عُد إلى الأرض${icon('forward')}</a><a class="btn btn--line" href="./atlas.html">مستكشف الكون</a></div></div>`;
