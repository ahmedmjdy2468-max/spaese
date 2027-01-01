export type NewsTag = 'nasa' | 'esa' | 'jaxa' | 'telescope' | 'exoplanet' | 'mission';

export const NEWS_TAG: Record<NewsTag, string> = {
  nasa: 'ناسا', esa: 'الوكالة الأوروبية', jaxa: 'الوكالة اليابانية', telescope: 'التلسكوبات', exoplanet: 'الكواكب الخارجية', mission: 'المهمات',
};

export interface NewsItem {
  id: string;
  /** Publication date at the original source, ISO. */
  date: string;
  title: string;
  text: string;
  /** What is established, and what is still open. */
  certainty?: string;
  tags: NewsTag[];
  image?: { src: string; alt: string };
  source: { name: string; url: string };
}

/** The date on which every item below was last read at its source. */
export const NEWS_CHECKED = '2027-01-01';

export const NEWS: NewsItem[] = [
  {
    id: 'artemis-3-stack', date: '2026-12-31', title: 'صاروخ «أرتميس 3» على منصة الإطلاق لاختبار الوقود',
    text: 'خرجت المرحلة الأساسية ومعززا الوقود الصلب من مبنى التجميع إلى المنصة 39B في 28 ديسمبر. سيختبر الفريق معدات تزويد بالوقود أعيد تصميمها وإجراءات العد التنازلي.',
    certainty: 'هذا اختبار أرضي وليس موعد إطلاق. المهمة نفسها ستجرب الالتحام في مدار الأرض ولن تهبط على القمر.',
    tags: ['nasa', 'mission'], image: { src: 'missions/artemis', alt: 'الأرض خلف أفق القمر من مهمة أرتميس 2' },
    source: { name: 'NASA', url: 'https://www.nasa.gov/image-article/artemis-iii-sls-short-stack-rolls-out/' },
  },
  {
    id: 'hubble-ds-tuc', date: '2026-12-24', title: 'هابل يرصد نجمًا يسحب غلاف كوكبه',
    text: 'يفقد الكوكب DS Tucanae A b غلافه، ويتجه الغاز نحو النجم على امتداد مجاله المغناطيسي. يقع النظام على بعد نحو 140 سنة ضوئية، ونُشرت الدراسة في «نيتشر أسترونومي».',
    certainty: 'تصفه ناسا بأنه أول مثال مرصود على هذا «السحب المغناطيسي».',
    tags: ['nasa', 'esa', 'telescope', 'exoplanet'], image: { src: 'satellites/hubble', alt: 'تلسكوب هابل في مداره' },
    source: { name: 'NASA Science', url: 'https://science.nasa.gov/missions/hubble/nasas-hubble-telescope-spots-host-star-stripping-planets-atmosphere/' },
  },
  {
    id: 'curiosity-record', date: '2026-12-23', title: 'كيوريوسيتي أطول مهمة عملًا على سطح المريخ',
    text: 'أتمت الجوالة 5,112 يومًا مريخيًا منذ هبوطها في فوهة غيل عام 2012، متجاوزة رقم «أوبورتيونيتي» بيوم واحد. التقطت للمناسبة صورة ذاتية من عشرات اللقطات.',
    tags: ['nasa', 'mission'], image: { src: 'topics/mars-exploration', alt: 'جوالة على سطح المريخ' },
    source: { name: 'NASA / JPL', url: 'https://www.nasa.gov/missions/mars-science-laboratory/curiosity-rover/nasas-curiosity-mars-rover-becomes-longest-operating-surface-mission/' },
  },
  {
    id: 'voyager-back', date: '2026-12-22', title: 'فوياجر 1 تعود إلى إرسال البيانات العلمية',
    text: 'وصلت أول بيانات علمية في 19 ديسمبر بعد انقطاع بدأ في 14 نوفمبر. أعاد المهندسون ضبط حاسوب البيانات مستعينين بوثائق من حادثة مشابهة وقعت قبل 45 سنة.',
    certainty: 'ما زال الفريق يدرس سبب اختلال الإعدادات، ويخطط لضبط ساعة أحد الحواسيب مطلع 2027.',
    tags: ['nasa', 'mission'], image: { src: 'missions/voyager-1', alt: 'رسم فني لمركبة فوياجر' },
    source: { name: 'NASA Science', url: 'https://science.nasa.gov/blogs/voyager/2026/12/22/nasas-voyager-1-returns-science-data-to-earth-again/' },
  },
  {
    id: 'webb-first-stars', date: '2026-12-18', title: 'ويب يجد أقوى دليل حتى الآن على النجوم الأولى',
    text: 'تشير أرصاد المجرة «هيبي»، التي نراها حين كان عمر الكون 440 مليون سنة، إلى أن جزءًا كبيرًا من نجومها يتكون من الهيدروجين والهيليوم فقط مثل أولى نجوم الكون.',
    certainty: 'تستخدم الوكالات عبارة «ربما»: الدليل قوي، لكنه ليس تأكيدًا نهائيًا.',
    tags: ['nasa', 'esa', 'telescope'], image: { src: 'satellites/jwst', alt: 'مرآة تلسكوب جيمس ويب' },
    source: { name: 'ESA/Webb', url: 'https://esawebb.org/news/weic2623/' },
  },
  {
    id: 'mmx-images', date: '2026-12-16', title: 'أولى صور «إم إم إكس» في طريقها إلى المريخ',
    text: 'نشرت جاكسا صورًا التقطتها كاميرا المركبة فائقة الدقة في 26 نوفمبر وهي على بعد نحو 9.6 ملايين كيلومتر من الأرض. هدف المهمة جلب عينة من قمر المريخ فوبوس.',
    tags: ['jaxa', 'mission'],
    source: { name: 'JAXA', url: 'https://global.jaxa.jp/press/2026/12/20261216-1_e.html' },
  },
  {
    id: 'bennu-phosphorus', date: '2026-12-11', title: 'عينات بينو تحوي فوسفورًا من كيمياء الحياة',
    text: 'عثر فريقان بقيادة باحثين في اليابان على ثلاثي الفوسفات وروابط فوسفورية لم تُرصد من قبل في عينات من خارج الأرض.',
    certainty: 'تؤكد ناسا أن هذا ليس دليلًا على وجود حياة على بينو، لا الآن ولا في الماضي.',
    tags: ['nasa', 'jaxa', 'mission'], image: { src: 'topics/asteroids', alt: 'الكويكب فيستا' },
    source: { name: 'NASA Science', url: 'https://science.nasa.gov/missions/osiris-rex/nasa-asteroid-bennu-sample-yields-phosphorous-critical-for-life/' },
  },
  {
    id: 'bepicolombo', date: '2026-12-10', title: 'بيبي كولومبو: مركبتان حول عطارد في وقت واحد',
    text: 'انفصلت المركبة الأوروبية عن اليابانية «ميو» ليلة 9 ديسمبر بعد رحلة دامت ثماني سنوات. صارت المهمة أول من يضع مركبتين حول عطارد معًا.',
    certainty: 'يبدأ العمل العلمي المنتظم في أبريل 2027.',
    tags: ['esa', 'jaxa', 'mission'], image: { src: 'planets/thumb-mercury', alt: 'كوكب عطارد' },
    source: { name: 'ESA', url: 'https://www.esa.int/articles/about-us/directorates/science/bepicolombo/arrival-bepicolombo-becomes-first-two-spacecraft-mission-at-mercury' },
  },
  {
    id: 'roman-first', date: '2026-12-07', title: 'تلسكوب رومان يكشف أولى صوره',
    text: 'سبع صور من التلسكوب الذي أُطلق في 30 أغسطس 2026، تضم أكبرها أكثر من 10 مليارات بكسل. سيدرس رومان الطاقة المظلمة والمادة المظلمة والكواكب الخارجية.',
    tags: ['nasa', 'telescope', 'exoplanet'],
    source: { name: 'NASA', url: 'https://www.nasa.gov/news-release/nasa-releases-first-images-from-nancy-grace-roman-space-telescope/' },
  },
  {
    id: 'hera-crater', date: '2026-11-25', title: 'هيرا تكشف ما فعله اصطدام «دارت» بالكويكب',
    text: 'تركت التجربة الأمريكية عام 2022 فوهة بعرض الكويكب ديمورفوس كله، وصار يتقلب بعشوائية في مداره. ورصدت المركبة الأوروبية مئات الصخور تدور حول الكويكبين.',
    tags: ['esa', 'nasa', 'jaxa', 'mission'],
    source: { name: 'ESA', url: 'https://www.esa.int/articles/about-us/directorates/operations/space-safety/hera/hera-reveals-stadium-sized-asteroid-crater-left-after-spacecraft-impact' },
  },
  {
    id: 'webb-cas-a', date: '2026-11-23', title: 'غبار مستعر أعظم يروي الساعات الأخيرة لنجم',
    text: 'تدعم أرصاد ويب لبقايا «ذات الكرسي أ» فكرة أن طبقات النجم الداخلية اندمجت قبل الانفجار بوقت قصير جدًا.',
    certainty: 'البيانات «تدعم» هذا التفسير، وقد كان التغير «ربما قبل ساعات» من الانفجار.',
    tags: ['esa', 'nasa', 'telescope'], image: { src: 'topics/supernovae', alt: 'بقايا ذات الكرسي أ' },
    source: { name: 'ESA/Webb', url: 'https://esawebb.org/news/weic2624/' },
  },
  {
    id: 'voyager-light-day', date: '2026-11-19', title: 'فوياجر 1 على بعد يوم ضوئي كامل',
    text: 'بلغت المركبة مسافة 25.9 مليار كيلومتر من الأرض في 18 نوفمبر 2026، بعد أكثر من 49 سنة من السفر. صارت الإشارة تحتاج إلى 24 ساعة في كل اتجاه.',
    tags: ['nasa', 'mission'], image: { src: 'missions/voyager-2', alt: 'رسم فني لمركبة فوياجر في أعماق الفضاء' },
    source: { name: 'NASA', url: 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/' },
  },
  {
    id: 'frb-record', date: '2026-10-08', title: 'ويب يحدد موقع أبعد ومضة راديوية سريعة',
    text: 'وجد التلسكوب المجرة التي صدرت منها الومضة FRB 20240304B، حين كان عمر الكون نحو 3 مليارات سنة. صغر المجرة وفتوتها يرجحان أن المصدر مغناطار شاب.',
    certainty: 'أصل هذه الومضات لم يُحسم بعد.',
    tags: ['esa', 'nasa', 'telescope'], image: { src: 'topics/neutron-stars', alt: 'تصوّر فني لمغناطار' },
    source: { name: 'ESA/Webb', url: 'https://esawebb.org/news/weic2621/' },
  },
];
