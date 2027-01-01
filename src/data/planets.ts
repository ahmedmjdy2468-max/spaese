import type { Source } from './types.ts';

export type PlanetClass = 'rocky' | 'gas' | 'ice';

export interface Gas {
  name: string;
  share: number;
}

export interface Planet {
  id: string;
  name: string;
  latin: string;
  cls: PlanetClass;
  epithet: string;
  summary: string;
  diameterKm: number;
  /** Equatorial diameter relative to Earth. */
  earthRatio: number;
  distanceMkm: number;
  distanceAu: number;
  day: string;
  dayNote: string;
  year: string;
  temperature: string;
  temperatureNote: string;
  moons: number;
  moonsNote: string;
  atmosphere: string;
  gases: Gas[];
  facts: [string, string, string];
  /** Visual parameters used by the WebGL renderer. */
  look: { tilt: number; spin: number; glow: [number, number, number]; ring?: boolean };
  source: Source;
}

export const CLASS_LABEL: Record<PlanetClass, string> = {
  rocky: 'كوكب صخري',
  gas: 'عملاق غازي',
  ice: 'عملاق جليدي',
};

const nasa = (slug: string, label: string): Source => ({
  label: `ناسا: ${label}`,
  url: `https://science.nasa.gov/${slug}/`,
});

export const PLANETS: Planet[] = [
  {
    id: 'mercury',
    name: 'عطارد',
    latin: 'Mercury',
    cls: 'rocky',
    epithet: 'الأصغر والأسرع',
    summary:
      'أصغر كواكب المجموعة الشمسية وأقربها إلى الشمس. لا غلاف جويًا يُعتد به حوله يحفظ الحرارة، لذلك يتأرجح سطحه بين حر شديد نهارًا وبرد قارس ليلًا.',
    diameterKm: 4879,
    earthRatio: 0.383,
    distanceMkm: 57.9,
    distanceAu: 0.39,
    day: '176 يومًا أرضيًا',
    dayNote: 'من شروق إلى شروق',
    year: '88 يومًا أرضيًا',
    temperature: 'من −180 إلى 430 °م',
    temperatureNote: 'بين الليل والنهار',
    moons: 0,
    moonsNote: 'بلا أقمار',
    atmosphere:
      'لا يملك غلافًا جويًا حقيقيًا، بل غلافًا خارجيًا شديد الرقة من ذرات الأكسجين والصوديوم والهيدروجين والهيليوم والبوتاسيوم، تقتلعها الرياح الشمسية والنيازك الدقيقة من السطح.',
    gases: [],
    facts: [
      'أسرع الكواكب في مداره: يقطع نحو 47 كيلومترًا في كل ثانية.',
      'قربه من الشمس لا يجعله الأشد حرارة، فالزهرة يتفوق عليه بفضل غلافه الكثيف.',
      'تحتفظ فوهات قرب قطبيه لا تصلها أشعة الشمس بجليد مائي، وفق بيانات مركبة «مسنجر».',
    ],
    look: { tilt: 2, spin: 0.05, glow: [0.62, 0.56, 0.52] },
    source: nasa('mercury/facts', 'حقائق عطارد'),
  },
  {
    id: 'venus',
    name: 'الزهرة',
    latin: 'Venus',
    cls: 'rocky',
    epithet: 'الأشد حرارة',
    summary:
      'قريب من الأرض حجمًا، بعيد عنها حالًا: غلاف كثيف من ثاني أكسيد الكربون يحبس الحرارة حتى تكفي لصهر الرصاص، وضغط يعادل 92 ضعف الضغط على سطح الأرض.',
    diameterKm: 12104,
    earthRatio: 0.949,
    distanceMkm: 108.2,
    distanceAu: 0.72,
    day: '117 يومًا أرضيًا',
    dayNote: 'من شروق إلى شروق',
    year: '225 يومًا أرضيًا',
    temperature: '464 °م',
    temperatureNote: 'متوسط حرارة السطح',
    moons: 0,
    moonsNote: 'بلا أقمار',
    atmosphere: 'غلاف سميك خانق تعلوه سحب من حمض الكبريتيك.',
    gases: [
      { name: 'ثاني أكسيد الكربون', share: 96.5 },
      { name: 'نيتروجين', share: 3.5 },
    ],
    facts: [
      'يدور حول نفسه بعكس معظم الكواكب، فتشرق الشمس هناك من الغرب.',
      'دورته حول نفسه (243 يومًا أرضيًا) أطول من سنته.',
      'ألمع جرم في سماء الليل بعد القمر، ويُرى قبيل الشروق أو بعيد الغروب، فعُرف بنجمة الصباح والمساء.',
    ],
    look: { tilt: 3, spin: -0.04, glow: [0.98, 0.78, 0.45] },
    source: nasa('venus/venus-facts', 'حقائق الزهرة'),
  },
  {
    id: 'earth',
    name: 'الأرض',
    latin: 'Earth',
    cls: 'rocky',
    epithet: 'موطننا الوحيد المعروف',
    summary:
      'العالم الوحيد الذي نعرف أنه يحتضن الحياة. يغطي الماء السائل معظم سطحه، ويحميه غلاف جوي ومجال مغناطيسي من قسوة الفضاء.',
    diameterKm: 12756,
    earthRatio: 1,
    distanceMkm: 149.6,
    distanceAu: 1,
    day: '24 ساعة',
    dayNote: 'اليوم الشمسي الوسطي',
    year: '365.25 يومًا',
    temperature: '15 °م',
    temperatureNote: 'متوسط حرارة السطح',
    moons: 1,
    moonsNote: 'قمرنا الوحيد',
    atmosphere: 'مزيج متوازن يتيح التنفس ويحرق معظم الشظايا الفضائية قبل وصولها إلى السطح.',
    gases: [
      { name: 'نيتروجين', share: 78.08 },
      { name: 'أكسجين', share: 20.95 },
      { name: 'أرغون وغازات أخرى', share: 0.97 },
    ],
    facts: [
      'يغطي المحيط نحو 71% من سطحها.',
      'أعلى كواكب المجموعة الشمسية كثافة: 5.51 غرامات لكل سنتيمتر مكعب.',
      'تسير حول الشمس بسرعة تقارب 30 كيلومترًا في الثانية دون أن نشعر بها.',
    ],
    look: { tilt: 23, spin: 0.09, glow: [0.4, 0.66, 1] },
    source: nasa('earth/facts', 'حقائق الأرض'),
  },
  {
    id: 'mars',
    name: 'المريخ',
    latin: 'Mars',
    cls: 'rocky',
    epithet: 'الكوكب الأحمر',
    summary:
      'عالم بارد مغبر تلوّنه أكاسيد الحديد. تحفظ وديانه ودلتاواته الجافة آثار ماء جرى قبل مليارات السنين، وعليها تنقّب الجوالات عن دلائل حياة قديمة.',
    diameterKm: 6792,
    earthRatio: 0.532,
    distanceMkm: 228,
    distanceAu: 1.52,
    day: '24 ساعة و40 دقيقة',
    dayNote: 'من شروق إلى شروق',
    year: '687 يومًا أرضيًا',
    temperature: 'من −153 إلى 20 °م',
    temperatureNote: 'بمتوسط −65 °م',
    moons: 2,
    moonsNote: 'فوبوس وديموس',
    atmosphere: 'غلاف رقيق لا يتجاوز ضغطه 1% من ضغط هواء الأرض.',
    gases: [
      { name: 'ثاني أكسيد الكربون', share: 95.1 },
      { name: 'نيتروجين', share: 2.6 },
      { name: 'أرغون وغازات أخرى', share: 2.3 },
    ],
    facts: [
      'يضم «أوليمبوس مونس»، أكبر براكين المجموعة الشمسية، بارتفاع يقارب ثلاثة أضعاف إفرست.',
      'يقترب قمره فوبوس منه نحو 1.8 متر كل قرن، وسيتحطم أو يرتطم به بعد نحو 50 مليون سنة.',
      'تدور حوله منذ فبراير 2021 مركبة «مسبار الأمل» الإماراتية، أول مهمة عربية بين الكواكب.',
    ],
    look: { tilt: 25, spin: 0.09, glow: [0.95, 0.5, 0.32] },
    source: nasa('mars/facts', 'حقائق المريخ'),
  },
  {
    id: 'jupiter',
    name: 'المشتري',
    latin: 'Jupiter',
    cls: 'gas',
    epithet: 'عملاق الكواكب',
    summary:
      'كرة هائلة من الهيدروجين والهيليوم بلا سطح صلب، تلفّها أحزمة من السحب وعواصف تدوم قرونًا، ويحيط بها أكثر من مئة قمر معروف.',
    diameterKm: 142984,
    earthRatio: 11.21,
    distanceMkm: 778.5,
    distanceAu: 5.2,
    day: '9.9 ساعات',
    dayNote: 'أقصر يوم بين الكواكب',
    year: '11.9 سنة أرضية',
    temperature: '−110 °م',
    temperatureNote: 'عند ضغط 1 بار',
    moons: 101,
    moonsNote: 'أقمار معتمدة حتى مارس 2026',
    atmosphere: 'غلاف عميق يتحول فيه الهيدروجين تحت الضغط إلى سائل، ثم إلى حالة فلزية موصلة للكهرباء.',
    gases: [
      { name: 'هيدروجين', share: 89.8 },
      { name: 'هيليوم', share: 10.2 },
    ],
    facts: [
      'كتلته تفوق ضعفي كتلة الكواكب الأخرى مجتمعة.',
      'البقعة الحمراء العظيمة عاصفة أوسع من كوكب الأرض.',
      'قمره غانيميد أكبر أقمار المجموعة الشمسية، وهو أكبر من كوكب عطارد.',
    ],
    look: { tilt: 3, spin: 0.16, glow: [0.95, 0.74, 0.52] },
    source: nasa('jupiter/jupiter-facts', 'حقائق المشتري'),
  },
  {
    id: 'saturn',
    name: 'زحل',
    latin: 'Saturn',
    cls: 'gas',
    epithet: 'سيد الحلقات',
    summary:
      'جوهرة المجموعة الشمسية بحلقاته البراقة من الجليد والصخر. وهو صاحب أكبر عدد من الأقمار المعروفة بين الكواكب.',
    diameterKm: 120536,
    earthRatio: 9.45,
    distanceMkm: 1432,
    distanceAu: 9.58,
    day: '10.7 ساعات',
    dayNote: 'مدة دورانه حول نفسه',
    year: '29.5 سنة أرضية',
    temperature: '−140 °م',
    temperatureNote: 'عند ضغط 1 بار',
    moons: 285,
    moonsNote: 'الأكثر أقمارًا، حتى مارس 2026',
    atmosphere: 'طبقات من الهيدروجين والهيليوم تعلوها سحب من بلورات الأمونيا.',
    gases: [
      { name: 'هيدروجين', share: 96.3 },
      { name: 'هيليوم', share: 3.25 },
      { name: 'ميثان وغازات أخرى', share: 0.45 },
    ],
    facts: [
      'متوسط كثافته أقل من كثافة الماء، وهو الكوكب الوحيد الذي يتصف بذلك.',
      'تمتد حلقاته الرئيسية حتى 282,000 كيلومتر عن الكوكب، بينما لا يزيد سمكها في الغالب على نحو 10 أمتار.',
      'على سطح قمره تيتان بحيرات وأنهار من الميثان والإيثان السائلين.',
    ],
    look: { tilt: 26, spin: 0.15, glow: [0.96, 0.82, 0.55], ring: true },
    source: nasa('saturn/facts', 'حقائق زحل'),
  },
  {
    id: 'uranus',
    name: 'أورانوس',
    latin: 'Uranus',
    cls: 'ice',
    epithet: 'الكوكب المائل على جنبه',
    summary:
      'عملاق جليدي فيروزي يتدحرج حول الشمس شبه مستلقٍ على جنبه. يمنحه الميثان لونه المميز، وتطوّقه 13 حلقة خافتة.',
    diameterKm: 51118,
    earthRatio: 4.01,
    distanceMkm: 2867,
    distanceAu: 19.2,
    day: '17.2 ساعة',
    dayNote: 'مدة دورانه حول نفسه',
    year: '84 سنة أرضية',
    temperature: '−195 °م',
    temperatureNote: 'عند ضغط 1 بار',
    moons: 29,
    moonsNote: 'أقمار معترف بها حتى أغسطس 2026',
    atmosphere: 'هيدروجين وهيليوم مع ميثان يمتص الضوء الأحمر فيبدو الكوكب أزرق مخضرًا.',
    gases: [
      { name: 'هيدروجين', share: 82.5 },
      { name: 'هيليوم', share: 15.2 },
      { name: 'ميثان', share: 2.3 },
    ],
    facts: [
      'يميل محور دورانه نحو 98 درجة، فيغرق كل قطب في شتاء مظلم يدوم قرابة 21 سنة.',
      'أول كوكب يُكتشف بالتلسكوب، على يد وليام هيرشل عام 1781.',
      'أقماره تحمل أسماء شخصيات من مسرحيات شكسبير وأشعار ألكسندر بوب.',
    ],
    look: { tilt: 98, spin: 0.1, glow: [0.55, 0.9, 0.95] },
    source: nasa('uranus/facts', 'حقائق أورانوس'),
  },
  {
    id: 'neptune',
    name: 'نبتون',
    latin: 'Neptune',
    cls: 'ice',
    epithet: 'الأبعد والأعتى رياحًا',
    summary:
      'أبعد الكواكب عن الشمس، عالم أزرق مظلم تعصف به أسرع الرياح المعروفة في المجموعة الشمسية. لا يُرى بالعين المجردة.',
    diameterKm: 49528,
    earthRatio: 3.88,
    distanceMkm: 4515,
    distanceAu: 30.1,
    day: '16.1 ساعة',
    dayNote: 'مدة دورانه حول نفسه',
    year: '164.8 سنة أرضية',
    temperature: '−200 °م',
    temperatureNote: 'عند ضغط 1 بار',
    moons: 16,
    moonsNote: 'أكبرها تريتون',
    atmosphere: 'هيدروجين وهيليوم وميثان فوق باطن كثيف من سوائل جليدية ساخنة.',
    gases: [
      { name: 'هيدروجين', share: 80 },
      { name: 'هيليوم', share: 18.5 },
      { name: 'ميثان', share: 1.5 },
    ],
    facts: [
      'تتجاوز سرعة رياحه 2,000 كيلومتر في الساعة.',
      'حُدّد موقعه بالحساب الرياضي قبل أن يُرصد بالتلسكوب عام 1846.',
      'أتم أول دورة كاملة حول الشمس منذ اكتشافه في عام 2011.',
    ],
    look: { tilt: 28, spin: 0.11, glow: [0.38, 0.55, 1] },
    source: nasa('neptune/neptune-facts', 'حقائق نبتون'),
  },
];
