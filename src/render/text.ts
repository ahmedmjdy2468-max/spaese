const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

const LTR_RUN = /[+−]?[A-Za-z0-9]+(?:[.,:/\-'’][A-Za-z0-9]+|(?<=[A-Za-z])\s[A-Za-z0-9]+)*%?/g;

/** Escapes text and isolates numbers and Latin names so the bidi algorithm cannot reorder them. */
export const rich = (s: string): string =>
  esc(s).replace(/(&[a-z#0-9]+;)|([^&]+)/g, (_all, entity: string | undefined, text: string | undefined) =>
    entity ?? (text ?? '').replace(LTR_RUN, (run) => `<bdi dir="ltr">${run}</bdi>`),
  );

export const fmt = (n: number, digits = 0): string =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

export const trim = (n: number, digits: number): string =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(n);

export interface Noun {
  one: string;
  two: string;
  few: string;
  many: string;
  genitive: string;
}

/** Arabic number agreement: 1, 2, 3 to 10, 11 to 99, then round hundreds and fractions. */
export const count = (n: number, noun: Noun): string => {
  if (!Number.isInteger(n)) return `${trim(n, 1)} ${noun.genitive}`;
  if (n === 1) return noun.one;
  if (n === 2) return noun.two;
  const tail = n % 100;
  if (tail >= 3 && tail <= 10) return `${fmt(n)} ${noun.few}`;
  if (tail >= 11) return `${fmt(n)} ${noun.many}`;
  return `${fmt(n)} ${noun.genitive}`;
};

export const YEARS: Noun = { one: 'سنة واحدة', two: 'سنتان', few: 'سنوات', many: 'سنة', genitive: 'سنة' };
export const DAYS: Noun = { one: 'يوم واحد', two: 'يومان', few: 'أيام', many: 'يومًا', genitive: 'يوم' };
export const HOURS: Noun = { one: 'ساعة واحدة', two: 'ساعتان', few: 'ساعات', many: 'ساعة', genitive: 'ساعة' };
export const MINUTES: Noun = { one: 'دقيقة واحدة', two: 'دقيقتان', few: 'دقائق', many: 'دقيقة', genitive: 'دقيقة' };
export const SECONDS: Noun = { one: 'ثانية واحدة', two: 'ثانيتان', few: 'ثوانٍ', many: 'ثانية', genitive: 'ثانية' };

/** "2026-12-18" becomes "18 ديسمبر 2026". */
export const dateAr = (iso: string): string => {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime())
    ? ''
    : new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
};
