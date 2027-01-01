import type { Kind } from './types.ts';
import { EVENTS, TERMS } from './meteors.ts';
import { AGENCIES, MISSIONS } from './missions.ts';
import { PEOPLE } from './people.ts';
import { PLANETS } from './planets.ts';
import { PAGES } from './routes.ts';
import { SATELLITES } from './satellites.ts';
import { CATEGORY, TOPICS } from './topics.ts';

export interface Entry {
  ref: string;
  kind: Kind;
  group: string;
  name: string;
  latin: string;
  hint: string;
  img: string;
  /** Other spellings and related words, in both languages. */
  extra: string;
}

const ALIASES: Record<string, string> = {
  'planet:mars': 'الكوكب الأحمر red planet',
  'planet:venus': 'فينوس نجمة الصباح',
  'planet:jupiter': 'جوبيتر',
  'planet:saturn': 'ساتورن حلقات',
  'satellite:iss': 'المحطة الفضائية international space station محطه',
  'satellite:jwst': 'جيمس ويب webb james telescope',
  'satellite:hubble': 'telescope تلسكوب',
  'satellite:starlink': 'سبيس اكس spacex انترنت',
  'satellite:gps': 'ملاحة جي بي اس navigation',
  'satellite:weather': 'طقس ارصاد weather goes',
  'mission:artemis': 'القمر moon اوريون orion ارتيميس',
  'mission:apollo-11': 'القمر moon ناسا nasa',
  'mission:perseverance': 'المريخ mars rover برسفيرنس المثابرة جوالة',
  'mission:voyager-1': 'فوياجير ناسا nasa',
  'mission:voyager-2': 'فوياجير ناسا nasa',
  'agency:esa': 'ايسا اوروبا europe',
  'agency:jaxa': 'جاكسا اليابان japan',
  'agency:mbrsc': 'الامارات دبي مسبار الامل hope uae',
  'event:chicxulub': 'ديناصورات dinosaur chicxulub المكسيك',
  'event:tunguska': 'tunguska سيبيريا روسيا',
  'event:halley': "halley's comet هالي",
  'event:chelyabinsk': 'chelyabinsk روسيا',
  'person:johnson': 'ناسا nasa رياضيات',
  'person:alneyadi': 'الامارات uae neyadi',
  'person:almansoori': 'الامارات uae hazza mansouri',
  'person:sultan-bin-salman': 'السعودية saudi سلمان',
  'person:ibn-al-haytham': 'alhazen الحسن بصريات',
  'person:einstein': 'اينشتاين انشتاين النسبية relativity',
  'person:hawking': 'هوكينج هوكنغ',
  'person:armstrong': 'ارمسترونج القمر',
  'person:gagarin': 'جاجارين قاقارين',
  'topic:andromeda': 'اندروميدا',
  'topic:milky-way': 'الطريق اللبني مجرتنا',
  'topic:orion-nebula': 'اوريون',
  'topic:crab-nebula': 'كراب',
  'topic:sirius': 'سيريوس',
  'topic:betelgeuse': 'منكب الجوزاء ابط الجوزاء بيتلجوس',
  'topic:supernovae': 'سوبرنوفا supernova انفجار نجم',
  'topic:black-holes': 'blackhole ثقب اسود جاذبية افق الحدث',
  'topic:sgr-a': 'sgr a ساجيتاريوس',
  'topic:neutron-stars': 'pulsar magnetar نابض نوابض مغناطار',
  'topic:moon': 'قمر lunar',
  'topic:europa': 'يوروبا',
  'topic:ganymede': 'جانيميد',
  'topic:asteroids': 'asteroid كويكب فيستا vesta بينو bennu',
  'topic:comets': 'comet مذنب',
  'topic:meteorites': 'meteor meteorite نيزك شهاب شهب',
  'topic:dark-matter': 'ماده مظلمه',
  'topic:dark-energy': 'طاقه مظلمه',
  'topic:exoplanets': 'exoplanet كواكب خارج المجموعة',
  'topic:mars-exploration': 'curiosity كيوريوسيتي rover جوالة',
  'topic:moon-exploration': 'apollo artemis ابولو ارتميس',
  'page:map': 'solar system map مدارات',
  'page:black-hole': 'simulation black hole',
  'page:news': 'news خبر',
  'page:gallery': 'apod صور اليوم picture of the day',
};

const entry = (kind: Kind, id: string, group: string, name: string, latin: string, hint: string, img = '', extra = ''): Entry => {
  const ref = `${kind}:${id}`;
  return { ref, kind, group, name, latin, hint, img, extra: `${ALIASES[ref] ?? ''} ${extra}`.trim() };
};

export const CATALOG: Entry[] = [
  ...PLANETS.map((p) => entry('planet', p.id, 'الكواكب', p.name, p.latin, p.epithet, `img/planets/thumb-${p.id}.webp`, 'كوكب planet')),
  ...TOPICS.map((t) => entry('topic', t.id, CATEGORY[t.cat], t.name, t.latin, t.tagline, `img/topics/${t.id}-sm.webp`, t.cat)),
  ...MISSIONS.map((m) => entry('mission', m.id, 'المهام', m.name, m.latin, m.tagline, `img/${m.image.src}.webp`, 'مهمة mission')),
  ...SATELLITES.map((s) => entry('satellite', s.id, 'الأقمار الصناعية والتلسكوبات', s.name, s.latin, s.tagline, `img/${s.image.src}.webp`, 'قمر صناعي satellite')),
  ...PEOPLE.map((p) => entry('person', p.id, 'الشخصيات', p.name, p.latin, p.summary, `img/people/${p.id}.webp`, p.role)),
  ...AGENCIES.map((a) => entry('agency', a.id, 'وكالات الفضاء', a.name, a.latin, a.place, '', 'وكالة agency')),
  ...EVENTS.map((e) => entry('event', e.id, 'الاصطدامات والعبور', e.name, e.id, `${e.kindLabel}، ${e.when}`, '', 'نيزك حدث impact')),
  ...TERMS.map((t) => entry('term', t.id, 'المصطلحات', t.name, t.latin, t.place, '', 'تعريف نيازك')),
  ...PAGES.filter((p) => p.id !== 'saved').map((p) => entry('page', p.id, 'التجارب والصفحات', p.label, p.id, p.hint)),
];
