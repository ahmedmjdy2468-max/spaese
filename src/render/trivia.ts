import { DID_YOU_KNOW } from '../data/trivia.ts';
import { icon } from './icons.ts';
import { rich } from './text.ts';

export const trivia = (): string => `
  <section class="section" id="quiz" aria-labelledby="quiz-title">
    <div class="dyk glass reveal" id="dyk" role="group" aria-roledescription="شريط متناوب" aria-label="هل تعلم؟">
      <h2 class="dyk__title">هل تعلم؟</h2>
      <p class="dyk__text" id="dyk-text">${rich(DID_YOU_KNOW[0] ?? '')}</p>
      <div class="dyk__ctl">
        <button type="button" class="iconbtn" data-dyk="prev" aria-label="المعلومة السابقة">${icon('back')}</button>
        <button type="button" class="iconbtn" data-dyk="toggle" aria-label="أوقف التبديل التلقائي">${icon('pause', 'is-playing')}${icon('play', 'is-paused')}</button>
        <button type="button" class="iconbtn" data-dyk="next" aria-label="المعلومة التالية">${icon('forward')}</button>
      </div>
      <span class="dyk__bar" aria-hidden="true"><i></i></span>
    </div>
    <div class="quizwrap">
      <div class="head reveal">
        <h2 id="quiz-title">اختبر معرفتك الكونية</h2>
        <p class="lead">خمسة أسئلة عما قرأته هنا. أجب عنها لتنال رتبتك، ثم أعد المحاولة بأسئلة مختلفة.</p>
      </div>
      <div class="quiz glass reveal" id="quiz-box"></div>
    </div>
  </section>`;
