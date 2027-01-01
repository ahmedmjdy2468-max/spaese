import { $, $$, reduced } from './env.ts';

/** Filters a card grid and slides the remaining cards to their new places. */
export const setupFilter = (
  group: string,
  gridSel: string,
  matches: (card: HTMLElement, value: string) => boolean,
  after: (value: string) => void = () => undefined,
): void => {
  const buttons = $$<HTMLButtonElement>(`[data-filter="${group}"] button`);
  const cards = [...$(gridSel).children] as HTMLElement[];
  const apply = (value: string): void => {
    const before = new Map(cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
    for (const c of cards) {
      c.hidden = value !== 'all' && !matches(c, value);
      if (!c.hidden) c.classList.add('is-in');
    }
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.value === value));
    after(value);
    if (reduced()) return;
    for (const c of cards) {
      if (c.hidden) continue;
      const was = before.get(c);
      const now = c.getBoundingClientRect();
      const frames = was
        ? [{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px)` }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }];
      c.animate(frames, { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  };
  for (const b of buttons) b.addEventListener('click', () => apply(b.dataset.value ?? 'all'));
};

const PLANET_NOTE: Record<string, string> = {
  all: '',
  rocky: 'أربعة عوالم صغيرة كثيفة، لكل منها سطح صلب يمكن الهبوط عليه.',
  gas: 'المشتري وزحل: كرتان هائلتان معظمهما هيدروجين وهيليوم، بلا سطح صلب.',
  ice: 'أورانوس ونبتون: أغلفة من الهيدروجين والهيليوم فوق باطن كثيف من الماء والميثان والأمونيا.',
};

export const setupFilters = (): void => {
  setupFilter(
    'planets',
    '#planets-grid',
    (c, v) => c.dataset.cls === v,
    (v) => {
      $('#planets-note').textContent = PLANET_NOTE[v] ?? '';
      for (const g of $$<SVGGElement>('.orrery__planet')) g.classList.toggle('is-dim', v !== 'all' && g.dataset.cls !== v);
    },
  );
  setupFilter(
    'people',
    '#people-grid',
    (c, v) => (c.dataset.tags ?? '').split(' ').includes(v),
  );
};
