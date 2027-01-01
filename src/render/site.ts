import { AGENCIES, MISSIONS } from '../data/missions.ts';
import { PEOPLE } from '../data/people.ts';
import { PLANETS } from '../data/planets.ts';
import { SATELLITES } from '../data/satellites.ts';
import { TOPICS } from '../data/topics.ts';
import { doors } from './doors.ts';
import { hero, telemetry } from './hero.ts';
import { lab } from './lab.ts';
import { meteors } from './meteors.ts';
import { agencyDetail, missionDetail, missions } from './missions.ts';
import { newsPage, newsStrip } from './news.ts';
import { blackHolePage, entityPage, galleryPage, mapPage, missionsPage, notFoundPage, savedPage } from './pages.ts';
import { people, personDetail } from './people.ts';
import { planetDetail, planets } from './planets.ts';
import { satelliteDetail, satellites } from './satellites.ts';
import { shell } from './shell.ts';
import { esc } from './text.ts';
import { atlasPage, topicPage } from './topics.ts';
import { trivia } from './trivia.ts';

interface Page {
  path: string;
  /** Chooses the page script and marks the current navigation link. */
  id: string;
  title: string;
  description: string;
  image: string;
  type: 'website' | 'article';
  body: () => string;
}

const SITE = 'بوابة الكون';
const page = (path: string, id: string, title: string, description: string, body: () => string, image = 'img/og.jpg', type: Page['type'] = 'website'): Page => ({
  path, id, title, description, body, image, type,
});

const clip = (s: string): string => (s.length <= 158 ? s : `${s.slice(0, s.lastIndexOf(' ', 155))}…`);

const home = (): string => [hero(), telemetry(), planets(), doors(), lab(), meteors(), satellites(), missions(), newsStrip(), people(), trivia()].join('');

const entity = (ref: string, name: string, latin: string, text: string, hint: string, img: string, back: { href: string; label: string }, article: () => string): Page =>
  page(`${ref.replace(':', '-')}.html`, 'entity', `${name} (${latin})`, clip(text), () => entityPage(ref, name, hint, img, back, article()), img || 'img/og.jpg', 'article');

export const SITE_PAGES: Page[] = [
  page('index.html', 'home', 'موسوعة الفضاء التفاعلية', 'موسوعة فضائية عربية تفاعلية: الكواكب والمجرات والثقوب السوداء والمهمات ورواد الفضاء، مع مختبر كوني وخريطة حية وصورة اليوم من ناسا.', home),
  page('solar-system.html', 'map', 'خريطة النظام الشمسي التفاعلية', 'حرّك الكواكب الثمانية على مداراتها الحقيقية، واقفز إلى أي تاريخ، وقارن المسافات كما هي.', mapPage),
  page('atlas.html', 'atlas', 'مستكشف الكون', 'تصفح المجرات والسدم والنجوم والثقوب السوداء والأقمار والكواكب القزمة بصور حقيقية وشرح عربي موثق.', atlasPage, 'img/topics/carina-nebula.webp'),
  page('black-hole.html', 'black-hole', 'محاكاة ثقب أسود', 'محاكاة تفاعلية لثقب أسود بقرص تراكم وانحناء ضوء، مع شرح الجاذبية وأفق الحدث والفرق بين الحقيقة والمحاكاة.', blackHolePage, 'img/topics/black-holes.webp'),
  page('missions.html', 'missions', 'مركز المهمات', 'أبولو وفوياجر وهابل وجيمس ويب وبيرسيفيرنس وأرتميس: الأهداف والإنجازات والحالة اليوم.', missionsPage, 'img/missions/artemis.webp'),
  page('news.html', 'news', 'أخبار الفضاء واكتشافاته', 'أحدث ما أعلنته ناسا ووكالتا الفضاء الأوروبية واليابانية، بتاريخ كل خبر ورابط مصدره.', newsPage),
  page('gallery.html', 'gallery', 'معرض صور ناسا اليومية', 'صورة اليوم الفلكية من ناسا وأرشيف الأيام السابقة، صورًا ومقاطع، بملء الشاشة.', galleryPage),
  page('saved.html', 'saved', 'مفضلتي', 'العوالم والمهمات والصور التي حفظتها.', savedPage),
  page('404.html', 'missing', 'الصفحة غير موجودة', 'هذه الصفحة غير موجودة.', notFoundPage),
  ...TOPICS.map((t) => page(`topic-${t.id}.html`, 'topic', `${t.name} (${t.latin})`, clip(t.lead), () => topicPage(t), `img/topics/${t.id}.webp`, 'article')),
  ...PLANETS.map((p) => entity(`planet:${p.id}`, p.name, p.latin, p.summary, p.epithet, `img/planets/thumb-${p.id}.webp`, { href: './#planets', label: 'الكواكب' }, () => planetDetail(p))),
  ...MISSIONS.map((m) => entity(`mission:${m.id}`, m.name, m.latin, m.text, m.tagline, `img/${m.image.src}.webp`, { href: './missions.html', label: 'مركز المهمات' }, () => missionDetail(m))),
  ...SATELLITES.map((s) => entity(`satellite:${s.id}`, s.name, s.latin, s.text, s.tagline, `img/${s.image.src}.webp`, { href: './#satellites', label: 'الأقمار الصناعية' }, () => satelliteDetail(s))),
  ...AGENCIES.map((a) => entity(`agency:${a.id}`, a.name, a.latin, a.text, a.place, '', { href: './#missions', label: 'ناسا والمهام' }, () => agencyDetail(a))),
  ...PEOPLE.map((p) => entity(`person:${p.id}`, p.name, p.latin, p.bio, p.summary, `img/people/${p.id}.webp`, { href: './#pioneers', label: 'رواد الفضاء' }, () => personDetail(p))),
];

const head = (p: Page, site: string): string => {
  const title = p.path === 'index.html' ? `${SITE} | ${p.title}` : `${p.title} | ${SITE}`;
  const at = (path: string): string => (site ? new URL(path === 'index.html' ? '' : path, site).href : `./${path}`);
  const hidden = p.id === 'saved' || p.id === 'missing';
  const data = {
    '@context': 'https://schema.org',
    '@type': p.type === 'article' ? 'Article' : 'WebPage',
    headline: p.title,
    description: p.description,
    inLanguage: 'ar',
    image: at(p.image),
    isPartOf: { '@type': 'WebSite', name: SITE },
  };
  return `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(p.description)}" />
    ${hidden ? '<meta name="robots" content="noindex" />' : ''}
    ${site && !hidden ? `<link rel="canonical" href="${at(p.path)}" /><meta property="og:url" content="${at(p.path)}" />` : ''}
    <meta property="og:type" content="${p.type}" />
    <meta property="og:site_name" content="${SITE}" />
    <meta property="og:locale" content="ar_AR" />
    <meta property="og:title" content="${esc(p.title)}" />
    <meta property="og:description" content="${esc(p.description)}" />
    <meta property="og:image" content="${at(p.image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
};

/** Fills the built HTML template for one page. */
export const fill = (template: string, p: Page, site: string): string =>
  template
    .replace('<!--head-->', () => head(p, site))
    .replace('__PAGE__', p.id)
    .replace('<!--page-->', () => shell(p.id, p.body()));

export const sitemap = (site: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITE_PAGES.filter((p) => p.id !== 'saved' && p.id !== 'missing')
    .map((p) => `  <url><loc>${new URL(p.path === 'index.html' ? '' : p.path, site).href}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
