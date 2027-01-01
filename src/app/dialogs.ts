import { $, $$ } from './env.ts';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';

const openers = new WeakMap<HTMLDialogElement, HTMLElement>();
const closers = new WeakMap<HTMLDialogElement, () => void>();

export const onClose = (dialog: HTMLDialogElement, fn: () => void): void => {
  closers.set(dialog, fn);
};

const syncLock = (): void => {
  document.documentElement.classList.toggle('is-locked', document.querySelector('dialog[open]') !== null);
};

export const openDialog = (dialog: HTMLDialogElement, focus?: HTMLElement): void => {
  if (!dialog.open) {
    const from = document.activeElement;
    if (from instanceof HTMLElement && from !== document.body) openers.set(dialog, from);
    dialog.showModal();
    syncLock();
  }
  focus?.focus();
};

/** Closes a dialog. Pass false when focus is about to move somewhere else on purpose. */
export const closeDialog = (dialog: HTMLDialogElement, restore = true): void => {
  if (!restore) openers.delete(dialog);
  dialog.close();
};

export const setupDialogs = (): void => {
  for (const dialog of $$<HTMLDialogElement>('dialog')) {
    dialog.addEventListener('close', () => {
      // The event arrives late: the dialog may already be showing something else.
      if (dialog.open) return;
      syncLock();
      closers.get(dialog)?.();
      openers.get(dialog)?.focus({ preventScroll: true });
      openers.delete(dialog);
    });
    dialog.addEventListener('pointerdown', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDialog(dialog);
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = $$(FOCUSABLE, dialog).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) return;
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === dialog || !dialog.contains(at))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !dialog.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    });
    $$('[data-close]', dialog).forEach((b) => b.addEventListener('click', () => closeDialog(dialog)));
  }

  const menu = $<HTMLDialogElement>('#menu');
  $('[data-open-menu]').addEventListener('click', () => openDialog(menu));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => closeDialog(menu, false)));
  window.matchMedia('(min-width: 1240px)').addEventListener('change', (e) => {
    if (e.matches && menu.open) closeDialog(menu);
  });
};
