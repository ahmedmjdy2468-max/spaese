/** Reduces Arabic and Latin text to a form where common spelling variants are equal. */
export const fold = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Edit distance that counts a swap of two neighbouring letters as one mistake. Stops early above `max`. */
export const distance = (a: string, b: string, max: number): number => {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min((prev[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, (before[j - 2] ?? 0) + 1);
      row.push(d);
      low = Math.min(low, d);
    }
    if (low > max) return max + 1;
    before = prev;
    prev = row;
  }
  return prev[b.length] ?? max + 1;
};

/** 0 when no word of `key` resembles `word`, up to 1 for an almost exact match. */
export const closeness = (key: string, word: string): number => {
  const allowed = word.length >= 7 ? 2 : word.length >= 4 ? 1 : 0;
  if (!allowed) return 0;
  let best = 0;
  for (const raw of key.split(' ')) {
    const part = raw.replace(/^ال/, '');
    if (part.length < 3) continue;
    const d = Math.min(distance(part, word, allowed), part.length > word.length ? distance(part.slice(0, word.length), word, allowed) + 0.25 : Infinity);
    if (d <= allowed + 0.25) best = Math.max(best, 1 - d / (allowed + 1.5));
  }
  return best;
};
