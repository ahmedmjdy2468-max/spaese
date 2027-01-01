import { esc } from './text.ts';

/** Arabic star names as they appear on the pointers of a historical astrolabe rete. */
const STARS = [
  'الدبران', 'العيوق', 'رجل الجبار', 'يد الجوزاء', 'الشعرى', 'قلب الأسد',
  'السماك الرامح', 'قلب العقرب', 'النسر الواقع', 'النسر الطائر', 'الذنب', 'فم الحوت',
];

const polar = (r: number, deg: number): string => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
};

const ticks = (r: number, step: number, len: (deg: number) => number): string => {
  let d = '';
  for (let deg = 0; deg < 360; deg += step) d += `M${polar(r, deg)}L${polar(r - len(deg), deg)}`;
  return d;
};

export const astrolabe = (): string => `
  <svg class="dial" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
    <g class="dial__limb">
      <circle r="492"/><circle r="452"/>
      <path d="${ticks(492, 2, (d) => (d % 30 === 0 ? 40 : d % 10 === 0 ? 20 : 9))}"/>
    </g>
    <g class="dial__rete">
      <circle r="440"/><circle r="398"/>
      <circle class="dial__ecliptic" cx="0" cy="-96" r="300"/>
      <circle cx="0" cy="-96" r="284"/>
      <path d="M-398 0H398M0 -398V398"/>
      ${STARS.map((name, i) => {
        const deg = i * 30 + 15;
        return `<g transform="rotate(${deg})"><text y="-411" direction="rtl">${esc(name)}</text><path class="dial__flame" d="M-7 -398C-5 -380 7 -372 2 -346C-2 -366 -14 -376 -7 -398Z"/><circle class="dial__star" cy="-340" r="3.5"/></g>`;
      }).join('')}
    </g>
  </svg>`;
