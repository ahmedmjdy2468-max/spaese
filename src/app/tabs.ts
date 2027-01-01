import { $, $$ } from './env.ts';

/** Roving-tabindex tabs. In RTL the next tab sits to the left, so ArrowLeft moves forward. */
export const setupTabs = (name: string, onSelect: (id: string) => void): ((id: string, focus?: boolean) => void) => {
  const list = $(`[data-tabs="${name}"]`);
  const tabs = $$<HTMLButtonElement>('[role="tab"]', list);

  const select = (id: string, focus = false): void => {
    for (const t of tabs) {
      const on = t.dataset.tab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (!on) continue;
      $(`#${t.getAttribute('aria-controls')}`).setAttribute('aria-labelledby', t.id);
      if (focus) t.focus();
    }
    onSelect(id);
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.tab ?? ''));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowLeft: i + 1, ArrowRight: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(tabs.at(to % tabs.length)?.dataset.tab ?? '', true);
    });
  });
  return select;
};
