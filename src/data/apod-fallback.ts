export interface FallbackPicture {
  id: string;
  title: string;
  text: string;
  credit: string;
  w: number;
  h: number;
  page: string;
}

/** Shown when NASA's service cannot answer. All images ship with the site. */
export const FALLBACK_PICTURES: FallbackPicture[] = [
  {
    id: 'carina',
    title: 'المنحدرات الكونية في سديم القاعدة',
    text: 'ما يبدو جبالًا تحت سماء مرصعة هو حافة تجويف غازي عملاق في منطقة تشكّل النجوم NGC 3324. نحتته الإشعاعات والرياح العاتية المنبعثة من نجوم فتية، وكشفت الأشعة تحت الحمراء لتلسكوب جيمس ويب نجومًا وليدة كانت مختبئة خلف الغبار.',
    credit: 'NASA, ESA, CSA, STScI',
    w: 1400,
    h: 810,
    page: 'https://images.nasa.gov/details/carina_nebula',
  },
  {
    id: 'earthset',
    title: 'غروب الأرض خلف القمر',
    text: 'التقط طاقم «أرتميس 2» هذا المشهد من نافذة مركبة أوريون في 6 أبريل 2026 أثناء الدوران حول القمر. تغيب الأرض الزرقاء خلف أفق قمري مليء بالفوهات، وتظهر السحب فوق أستراليا وأوقيانوسيا في جانبها المضيء.',
    credit: 'NASA / Artemis II',
    w: 1400,
    h: 933,
    page: 'https://images.nasa.gov/details/art002e021219',
  },
  {
    id: 'ring-nebula',
    title: 'سديم الحلقة',
    text: 'غلاف متوهج قذفه نجم يشبه الشمس في أواخر حياته، على بعد نحو 2,000 سنة ضوئية في كوكبة القيثارة. تجمع الصورة بين رصد تلسكوب هابل وبيانات بالأشعة تحت الحمراء من التلسكوب الثنائي الكبير في أريزونا.',
    credit: 'NASA, ESA, C.R. O’Dell, G.J. Ferland, W.J. Henney, M. Peimbert',
    w: 1100,
    h: 1060,
    page: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001464',
  },
  {
    id: 'deep-field',
    title: 'حقل هابل العميق',
    text: 'وجّه هابل عدسته عشرة أيام متتالية في ديسمبر 1995 نحو رقعة بدت شبه خالية من السماء، فظهرت فيها آلاف المجرات. بعض هذا الضوء بدأ رحلته حين كان الكون في مهده.',
    credit: 'NASA/JPL/STScI Hubble Deep Field Team',
    w: 1100,
    h: 1100,
    page: 'https://images.nasa.gov/details/PIA12110',
  },
  {
    id: 'andromeda',
    title: 'مجرة المرأة المسلسلة',
    text: 'جارتنا الكبرى على بعد نحو 2.5 مليون سنة ضوئية. جُمعت هذه البانوراما من آلاف اللقطات لتلسكوب هابل، وبلغ وضوحها حد تمييز النجوم منفردة عبر امتداد طوله 61,000 سنة ضوئية.',
    credit: 'NASA, ESA, J. Dalcanton, PHAT Team, R. Gendler',
    w: 1280,
    h: 720,
    page: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000833',
  },
];
