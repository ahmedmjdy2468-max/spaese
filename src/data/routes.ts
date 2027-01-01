/** Pages that stand beside the home page, in the order the navigation shows them. */
export const PAGES = [
  { id: 'map', path: 'solar-system.html', label: 'خريطة النظام الشمسي', hint: 'ثمانية كواكب في مواقعها الآن' },
  { id: 'atlas', path: 'atlas.html', label: 'مستكشف الكون', hint: 'مجرات وسدم ونجوم وعوالم' },
  { id: 'black-hole', path: 'black-hole.html', label: 'محاكاة الثقب الأسود', hint: 'شاهد الضوء وهو ينحني' },
  { id: 'missions', path: 'missions.html', label: 'مركز المهمات', hint: 'أهدافها وحالتها اليوم' },
  { id: 'news', path: 'news.html', label: 'الأخبار والاكتشافات', hint: 'بتواريخها ومصادرها الأصلية' },
  { id: 'gallery', path: 'gallery.html', label: 'معرض صور ناسا', hint: 'صورة اليوم وأرشيفها' },
  { id: 'saved', path: 'saved.html', label: 'مفضلتي', hint: 'ما حفظته على هذا الجهاز' },
] as const;

/** Maps an entity reference such as "planet:mars" to the page that holds it. */
export const hrefOf = (ref: string): string => {
  const [kind, id = ''] = ref.split(':');
  if (kind === 'event') return `./?event=${id}#timeline`;
  if (kind === 'term') return `./#term-${id}`;
  return `./${kind}-${id}.html`;
};
