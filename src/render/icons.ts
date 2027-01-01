const PATHS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  sound: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  menu: '<path d="M4 7.5h16M4 12h16M9 16.5h11"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  forward: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M16 6v12L7 12z"/>',
  replay: '<path d="M5 12a7 7 0 1 0 2.3-5.2"/><path d="M7.5 3v4h4"/>',
  external: '<path d="M10 5H5v14h14v-5M14 5h5v5M19 5l-8 8"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  save: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.3 10.8l6.4-3.5M8.3 13.2l6.4 3.5"/>',
  read: '<path d="M12 7c-2-1.5-4.5-2-8-2v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V5c-3.5 0-6 .5-8 2zM12 7v13"/>',
  page: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  down: '<path d="M6 9.5l6 6 6-6"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
} as const;

export type IconName = keyof typeof PATHS;

export const icon = (name: IconName, cls = ''): string =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

export const logo = (): string =>
  `<svg class="logo" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle class="logo__planet" cx="20" cy="20" r="8.5"/><ellipse class="logo__ring" cx="20" cy="20" rx="17" ry="6" transform="rotate(-18 20 20)"/><path class="logo__star" d="M32.5 3l1.1 2.9L36.5 7l-2.9 1.1L32.5 11l-1.1-2.9L28.5 7l2.9-1.1z"/><circle class="logo__moon" cx="6" cy="9" r="1.6"/></svg>`;
