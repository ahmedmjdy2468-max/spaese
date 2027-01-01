import { DID_YOU_KNOW, QUESTIONS, RANKS, type Question } from '../data/trivia.ts';
import { icon } from '../render/icons.ts';
import { esc, rich } from '../render/text.ts';
import { $, $$, onMotionChange, reduced } from './env.ts';
import { addJob } from './ticker.ts';

const HOLD_MS = 7500;

const setupFacts = (): void => {
  const bar = $('#dyk');
  const text = $('#dyk-text');
  const line = $('.dyk__bar i', bar);
  const toggle = $<HTMLButtonElement>('[data-dyk="toggle"]', bar);
  let at = 0;
  let spent = 0;
  let playing = !reduced();
  let held = false;
  let visible = false;

  const show = (i: number): void => {
    at = (i + DID_YOU_KNOW.length) % DID_YOU_KNOW.length;
    spent = 0;
    text.innerHTML = rich(DID_YOU_KNOW[at] ?? '');
    if (!reduced())
      text.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' });
  };
  const sync = (): void => {
    bar.classList.toggle('is-paused', !playing);
    toggle.setAttribute('aria-label', playing ? 'أوقف التبديل التلقائي' : 'شغّل التبديل التلقائي');
    text.setAttribute('aria-live', playing ? 'off' : 'polite');
    line.style.transform = `scaleX(${playing ? spent / HOLD_MS : 0})`;
  };

  bar.addEventListener('click', (e) => {
    const act = (e.target as Element).closest<HTMLElement>('[data-dyk]')?.dataset.dyk;
    if (act === 'next') show(at + 1);
    if (act === 'prev') show(at - 1);
    if (act === 'toggle') playing = !playing;
    sync();
  });
  bar.addEventListener('pointerenter', () => (held = true));
  bar.addEventListener('pointerleave', () => (held = false));
  bar.addEventListener('focusin', (e) => (held = (e.target as Element).matches(':focus-visible')));
  bar.addEventListener('focusout', () => (held = false));
  new IntersectionObserver((e) => {
    visible = e[0]?.isIntersecting ?? false;
  }).observe(bar);
  onMotionChange(() => {
    playing = !reduced();
    sync();
  });
  addJob((_now, dt) => {
    if (!playing || held || !visible) return;
    spent += dt;
    if (spent >= HOLD_MS) show(at + 1);
    line.style.transform = `scaleX(${(spent / HOLD_MS).toFixed(4)})`;
  });
  sync();
};

const shuffled = <T>(list: readonly T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
};

const ROUND = 5;

const medal = (score: number): string => `
  <svg class="medal" viewBox="0 0 200 220" role="img" aria-label="وسام الرتبة">
    <defs><linearGradient id="medal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9B0"/><stop offset=".5" stop-color="#F5C451"/><stop offset="1" stop-color="#9C7420"/></linearGradient></defs>
    <path class="medal__arch" d="M20 210V96a80 80 0 0 1 160 0v114z"/>
    <path class="medal__inner" d="M34 210V98a66 66 0 0 1 132 0v112"/>
    <path fill="url(#medal)" d="M100 52l13 33 35 2-27 23 9 34-30-19-30 19 9-34-27-23 35-2z"/>
    ${Array.from({ length: ROUND }, (_, i) => `<circle class="medal__dot${i < score ? ' is-on' : ''}" cx="${148 - i * 24}" cy="180" r="6"/>`).join('')}
  </svg>`;

const setupQuiz = (): void => {
  const box = $('#quiz-box');
  let round: Question[] = [];
  let used: Question[] = [];
  let at = 0;
  let score = 0;

  const begin = (): void => {
    const fresh = shuffled(QUESTIONS.filter((q) => !used.includes(q)));
    round = [...fresh, ...shuffled(used)].slice(0, ROUND);
    used = round;
    at = 0;
    score = 0;
    ask();
  };

  const ask = (): void => {
    const q = round[at];
    if (!q) return;
    box.innerHTML = `
      <div class="quiz__top"><p>${rich(`السؤال ${at + 1} من ${ROUND}`)}</p><div class="quiz__dots" aria-hidden="true">${round.map((_, i) => `<i class="${i < at ? 'is-done' : i === at ? 'is-now' : ''}"></i>`).join('')}</div></div>
      <h3 id="quiz-q" tabindex="-1">${rich(q.q)}</h3>
      <div class="quiz__options" role="group" aria-labelledby="quiz-q">${shuffled(q.options.map((o, i) => ({ o, i })))
        .map(({ o, i }) => `<button type="button" data-answer="${i}"><span>${rich(o)}</span></button>`)
        .join('')}</div>
      <div class="quiz__after" aria-live="polite"></div>`;
    if (at > 0 || document.activeElement === document.body) $('#quiz-q', box).focus({ preventScroll: true });
  };

  const answer = (b: HTMLButtonElement): void => {
    const q = round[at];
    if (!q) return;
    const right = Number(b.dataset.answer) === q.answer;
    if (right) score += 1;
    for (const o of $$<HTMLButtonElement>('[data-answer]', box)) {
      o.disabled = true;
      const ok = Number(o.dataset.answer) === q.answer;
      if (ok) o.classList.add('is-right');
      else if (o === b) o.classList.add('is-wrong');
      if (ok || o === b) o.insertAdjacentHTML('beforeend', icon(ok ? 'check' : 'close'));
    }
    $('.quiz__after', box).innerHTML = `
      <p><strong>${right ? 'إجابة صحيحة.' : 'ليست هذه.'}</strong> ${rich(q.why)}</p>
      <button type="button" class="btn btn--gold" data-quiz="next">${at + 1 < ROUND ? 'السؤال التالي' : 'اعرض رتبتي'}${icon('forward')}</button>`;
    $('[data-quiz="next"]', box).focus({ preventScroll: true });
  };

  const finish = (): void => {
    const rank = RANKS.find((r) => score >= r.min);
    if (!rank) return;
    box.innerHTML = `
      <div class="quiz__end">
        ${medal(score)}
        <p class="detail__kind">${rich(`${score} من ${ROUND}`)}</p>
        <h3 tabindex="-1">${esc(rank.name)}</h3>
        <p>${esc(rank.text)}</p>
        <button type="button" class="btn btn--gold" data-quiz="replay">${icon('replay')}العب من جديد</button>
      </div>`;
    $('h3', box).focus({ preventScroll: true });
  };

  box.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    if (b.dataset.answer) answer(b);
    else if (b.dataset.quiz === 'next') {
      at += 1;
      if (at < ROUND) ask();
      else finish();
    } else {
      begin();
      $('#quiz-q', box).focus({ preventScroll: true });
    }
  });

  box.innerHTML = `
    <div class="quiz__start">${medal(ROUND)}<div><h3>خمسة أسئلة ورتبة واحدة</h3><p>من راصد مبتدئ إلى سفير الكون. لا وقت محددًا، وبعد كل إجابة شرح قصير.</p><button type="button" class="btn btn--gold" data-quiz="start">ابدأ الاختبار${icon('forward')}</button></div></div>`;
};

export const setupTrivia = (): void => {
  setupFacts();
  setupQuiz();
};
