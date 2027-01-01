import type { Source, Stat } from './types.ts';

export interface Term {
  id: string;
  name: string;
  latin: string;
  place: string;
  text: string;
  size: string;
}

export const TERMS: Term[] = [
  {
    id: 'comet',
    name: 'المذنّب',
    latin: 'Comet',
    place: 'أطراف المجموعة الشمسية',
    text: 'نواة من الجليد والغبار والصخر. كلما اقتربت من الشمس تبخر جليدها، فأحاطت بها هالة وامتد منها ذيل قد يبلغ ملايين الكيلومترات.',
    size: 'نواة بضعة كيلومترات عادة',
  },
  {
    id: 'asteroid',
    name: 'الكويكب',
    latin: 'Asteroid',
    place: 'معظمها بين المريخ والمشتري',
    text: 'جرم صخري أو فلزي يدور حول الشمس، بقي من زمن تشكّل الكواكب قبل نحو 4.6 مليارات سنة، ولا غلاف جويًا له.',
    size: 'من بضعة أمتار إلى مئات الكيلومترات',
  },
  {
    id: 'meteoroid',
    name: 'النيزك الفضائي',
    latin: 'Meteoroid',
    place: 'لا يزال في الفضاء',
    text: 'شظية صغيرة انفصلت عن كويكب أو مذنب، وأحيانًا عن القمر أو المريخ، وما زالت تسبح في الفضاء قبل أن تلاقي الأرض.',
    size: 'من حبة غبار إلى كويكب صغير',
  },
  {
    id: 'meteor',
    name: 'الشهاب',
    latin: 'Meteor',
    place: 'داخل الغلاف الجوي',
    text: 'الوميض الذي نراه حين تدخل الشظية الغلاف الجوي بسرعة هائلة فتتوهج وتحترق. هو ضوء وليس حجرًا، ويسمّيه الناس «نجمًا ساقطًا».',
    size: 'معظمها بحجم حبة الرمل أو الحصاة',
  },
  {
    id: 'meteorite',
    name: 'الحجر النيزكي',
    latin: 'Meteorite',
    place: 'على سطح الأرض',
    text: 'ما ينجو من رحلة الاحتراق ويبلغ الأرض. عينة مجانية من الفضاء يدرسها العلماء لمعرفة تاريخ المجموعة الشمسية.',
    size: 'من حصاة إلى عشرات الأطنان',
  },
];

export type EventKind = 'impact' | 'airburst' | 'flyby';

export interface CosmicEvent {
  id: string;
  name: string;
  when: string;
  short: string;
  kind: EventKind;
  kindLabel: string;
  text: string;
  stats: Stat[];
  legacy: string;
  source: Source;
}

export const EVENTS: CosmicEvent[] = [
  {
    id: 'chicxulub',
    name: 'تشيكشولوب',
    when: 'قبل 66 مليون سنة',
    short: '66 مليون سنة',
    kind: 'impact',
    kindLabel: 'اصطدام',
    text: 'ارتطم كويكب بعرض نحو 10 كيلومترات بما يُعرف اليوم بشبه جزيرة يوكاتان في المكسيك. حجب الغبار والسخام ضوء الشمس وبردت الأرض، فانقرض نحو ثلاثة أرباع الأنواع، ومنها الديناصورات غير الطائرة.',
    stats: [
      { label: 'قطر الجرم', value: 'نحو 10 كم' },
      { label: 'قطر الفوهة', value: 'نحو 180 كم' },
      { label: 'الأنواع المنقرضة', value: 'نحو 75%' },
    ],
    legacy: 'طبقة رقيقة غنية بالإيريديوم في صخور العالم كانت الخيط الذي قاد العلماء إلى الاصطدام عام 1980.',
    source: { label: 'مختبر الدفع النفاث، ناسا: فوهة تشيكشولوب', url: 'https://www.jpl.nasa.gov/news/a-smoking-gun-for-dinosaur-extinction/' },
  },
  {
    id: 'tunguska',
    name: 'تونغوسكا',
    when: '30 يونيو 1908',
    short: '1908',
    kind: 'airburst',
    kindLabel: 'انفجار جوي',
    text: 'انفجر جرم صخري في الهواء فوق غابات سيبيريا النائية قبل أن يبلغ الأرض. سوّى عصف الانفجار ملايين الأشجار بالأرض على هيئة جناحي فراشة، ولم يترك فوهة مؤكدة.',
    stats: [
      { label: 'قطر الجرم', value: 'من 50 إلى 100 متر' },
      { label: 'ارتفاع الانفجار', value: 'من 6 إلى 10 كم' },
      { label: 'الغابات المدمرة', value: 'نحو 2,150 كم²' },
    ],
    legacy: 'ذكراه في 30 يونيو هي اليوم الدولي للكويكبات الذي أقرته الأمم المتحدة.',
    source: {
      label: 'مرصد الأرض، ناسا: انفجار كوني فوق سيبيريا',
      url: 'https://science.nasa.gov/earth/earth-observatory/a-cosmic-explosion-over-siberia-154488/',
    },
  },
  {
    id: 'halley',
    name: 'مذنب هالي',
    when: 'آخر حضيض: 9 فبراير 1986',
    short: '1986',
    kind: 'flyby',
    kindLabel: 'عبور بلا اصطدام',
    text: 'زائر دوري يعود كل 76 سنة تقريبًا، ولم يصطدم بالأرض قط. في مروره عام 1986 بقي على بعد 63 مليون كيلومتر منا عند أقرب نقطة، واستقبله أسطول من المركبات أبرزها «جيوتو» الأوروبية التي صوّرت نواته عن قرب.',
    stats: [
      { label: 'أبعاد النواة', value: 'نحو 15 × 8 كم' },
      { label: 'أقرب مسافة عام 1986', value: '63 مليون كم' },
      { label: 'العودة المقبلة', value: 'صيف 2061' },
    ],
    legacy: 'حطامه يمنحنا كل عام زختي شهب: إيتا الدلويات في مايو والجباريات في أكتوبر.',
    source: { label: 'ناسا: مذنب هالي', url: 'https://science.nasa.gov/solar-system/comets/1p-halley/' },
  },
  {
    id: 'chelyabinsk',
    name: 'تشيليابينسك',
    when: '15 فبراير 2013',
    short: '2013',
    kind: 'airburst',
    kindLabel: 'انفجار جوي',
    text: 'دخل كويكب صغير الغلاف الجوي فوق روسيا دون إنذار وانفجر بضوء فاق سطوع الشمس. وصلت موجة الصدمة بعد الضوء، فحطمت النوافذ وأصابت أكثر من 1,600 شخص، معظمهم بشظايا الزجاج.',
    stats: [
      { label: 'قطر الجرم', value: 'نحو 18 مترًا' },
      { label: 'ارتفاع الانفجار', value: 'نحو 23 كم' },
      { label: 'الطاقة', value: 'نحو 440 كيلوطن' },
    ],
    legacy: 'كان من دوافع إنشاء ناسا مكتب تنسيق الدفاع الكوكبي عام 2016.',
    source: {
      label: 'ناسا: من تونغوسكا إلى تشيليابينسك',
      url: 'https://www.nasa.gov/history/115-years-ago-the-tunguska-asteroid-impact-event/',
    },
  },
];
