import { $, $$ } from './env.ts';

const setupScroll = (): void => {
  const bar = $('#progress');
  const nav = $('#nav');
  let queued = false;
  const update = (): void => {
    queued = false;
    const room = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
  };
  const ask = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask, { passive: true });
  update();
};

const setupSpy = (): void => {
  const links = $$('[data-nav]');
  const sections = [...new Set(links.map((l) => l.dataset.nav ?? ''))].flatMap((id) => document.querySelector(`#${id}`) ?? []);
  if (sections.length < 2) return;
  const mark = (id: string): void => {
    for (const l of links) {
      if (l.dataset.nav === id) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    }
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) mark(e.target.id);
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
  mark('home');
};

const setupReveal = (): void => {
  const io = new IntersectionObserver(
    (entries) => {
      let delay = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(delay, 320)}ms`;
        delay += 55;
        el.classList.add('is-in');
        el.addEventListener('transitionend', () => (el.style.transitionDelay = ''), { once: true });
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.04 },
  );
  $$('.reveal').forEach((el) => io.observe(el));
};

/** Moves the gold light on card borders to where the pointer is. */
const setupGlow = (): void => {
  document.addEventListener(
    'pointermove',
    (e) => {
      const card = (e.target as Element).closest?.<HTMLElement>('.glass');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
    },
    { passive: true },
  );
};

/** Places the "experiences" panel under its button. */
const setupExplore = (): void => {
  const panel = $('#explore');
  const button = $('.nav__more');
  panel.addEventListener('beforetoggle', (e) => {
    if (e.newState !== 'open') return;
    const r = button.getBoundingClientRect();
    panel.style.top = `${r.bottom + 10}px`;
    panel.style.left = `${Math.max(16, r.left + r.width / 2 - 170)}px`;
  });
  panel.addEventListener('toggle', (e) => button.classList.toggle('is-open', e.newState === 'open'));
  window.addEventListener('scroll', () => panel.matches(':popover-open') && panel.hidePopover(), { passive: true });
};

/** Content that loads during a jump, such as the picture of the day, would leave the target in the wrong place. */
const setupJumps = (): void => {
  let release: (() => void) | null = null;
  const hold = (target: HTMLElement): void => {
    release?.();
    const settled = new ResizeObserver(() => align());
    let arrived = false;
    const align = (): void => {
      if (!arrived) return;
      const margin = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(target).scrollMarginTop);
      if (Math.abs(target.getBoundingClientRect().top - margin) > 8) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    const arrive = (): void => {
      arrived = true;
      align();
    };
    const user = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const stop = (): void => {
      settled.disconnect();
      window.removeEventListener('scrollend', arrive);
      for (const t of user) window.removeEventListener(t, stop);
      clearTimeout(timer);
      release = null;
    };
    const timer = setTimeout(stop, 6000);
    window.addEventListener('scrollend', arrive);
    for (const t of user) window.addEventListener(t, stop, { passive: true });
    settled.observe($('main'));
    release = stop;
  };
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]');
    if (!link || link.pathname !== location.pathname || link.hash.length < 2) return;
    const target = document.getElementById(link.hash.slice(1));
    if (target) hold(target);
  });
};

export const setupPage = (): void => {
  setupJumps();
  setupScroll();
  setupSpy();
  setupReveal();
  setupGlow();
  setupExplore();
};
