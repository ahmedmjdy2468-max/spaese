/**
 * NASA retired api.nasa.gov/planetary/apod on 1 December 2026. This is its official replacement,
 * documented on https://api.nasa.gov/. It returns a newest-first list.
 */
const ENDPOINT = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic/';
export const TIMEOUT_MS = 12_000;

export type Failure = 'limit' | 'timeout' | 'offline' | 'server';

export interface Picture {
  date: string;
  title: string;
  text: string;
  credit: string;
  alt: string;
  page: string;
  image: string | null;
  original: string | null;
  video: { kind: 'embed' | 'file'; src: string } | null;
}

export const REASON: Record<Failure, string> = {
  limit: 'بلغت خدمة ناسا حد الطلبات المجانية لهذه الساعة.',
  timeout: 'تأخرت خدمة ناسا في الرد أكثر من 12 ثانية.',
  offline: 'لا يوجد اتصال بالإنترنت الآن.',
  server: 'خدمة ناسا لا تستجيب الآن.',
};

export class ApodError extends Error {
  readonly reason: Failure;
  constructor(reason: Failure) {
    super(reason);
    this.reason = reason;
  }
}

const parse = (html: string): Document => new DOMParser().parseFromString(html, 'text/html');
const plain = (v: unknown): string => (typeof v === 'string' ? (parse(v).body.textContent ?? '').replace(/\s+/g, ' ').trim() : '');

const https = (v: unknown, hosts?: RegExp): string | null => {
  if (typeof v !== 'string' || !v) return null;
  try {
    const url = new URL(v, 'https://science.nasa.gov/');
    return url.protocol === 'https:' && (!hosts || hosts.test(url.hostname)) ? url.href : null;
  } catch {
    return null;
  }
};

/** Originals can exceed 5 MB, so ask NASA's image service for a screen-sized rendition. */
export const resized = (src: string, width = 1400): string =>
  src.startsWith('https://assets.science.nasa.gov/content/dam/')
    ? `${src.replace('/content/dam/', '/dynamicimage/assets/')}?w=${width}&fit=clip`
    : src;

const NASA = /(^|\.)nasa\.gov$/;
const PLAYER = /^(www\.)?(youtube\.com|youtube-nocookie\.com)$|^player\.vimeo\.com$/;

const videoFrom = (html: unknown): Picture['video'] => {
  if (typeof html !== 'string') return null;
  const doc = parse(html);
  const embed = https(doc.querySelector('iframe')?.getAttribute('src'), PLAYER);
  if (embed) return { kind: 'embed', src: embed.replace('www.youtube.com', 'www.youtube-nocookie.com') };
  const file = https(doc.querySelector('video source, video[src]')?.getAttribute('src'), NASA);
  return file ? { kind: 'file', src: file } : null;
};

const normalise = (raw: unknown): Picture => {
  const d = raw as Record<string, unknown> | undefined;
  const title = plain(d?.title);
  const text = plain(d?.explanation).replace(/^Explanation:\s*/, '');
  if (!d || !title || !text) throw new ApodError('server');
  const isVideo = d.media_type !== 'image';
  const alt = plain(d.alt);
  const image = https(d.hdurl, NASA);
  return {
    date: typeof d.date === 'string' ? d.date : '',
    title,
    text,
    credit: plain(d.copyright) || plain(d.credit),
    alt: alt && alt !== 'TBD' ? alt : title,
    page: https(d.permalink, NASA) ?? 'https://science.nasa.gov/apod/',
    image: image && resized(image),
    original: image,
    video: isVideo ? videoFrom(d.basic_html) : null,
  };
};

const PER_PAGE_LIMIT = 100;

/** Newest first. Page numbers start at 1. */
export const fetchPictures = async (perPage: number, page = 1): Promise<Picture[]> => {
  if (!navigator.onLine) throw new ApodError('offline');
  const url = `${ENDPOINT}?per_page=${Math.min(perPage, PER_PAGE_LIMIT)}&page=${page}`;
  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    throw new ApodError(e instanceof DOMException && e.name === 'TimeoutError' ? 'timeout' : navigator.onLine ? 'server' : 'offline');
  }
  if (res.status === 429) throw new ApodError('limit');
  if (!res.ok) throw new ApodError('server');
  let list: unknown;
  try {
    list = await res.json();
  } catch (e) {
    throw new ApodError(e instanceof DOMException && e.name === 'TimeoutError' ? 'timeout' : 'server');
  }
  if (!Array.isArray(list)) throw new ApodError('server');
  const pictures = list.flatMap((raw) => {
    try {
      return [normalise(raw)];
    } catch {
      return [];
    }
  });
  if (!pictures.length) throw new ApodError('server');
  return pictures;
};

export const reasonOf = (e: unknown): Failure => (e instanceof ApodError ? e.reason : 'server');

/** Builds the element that plays a video entry. */
export const player = (video: NonNullable<Picture['video']>, onError: () => void): HTMLElement => {
  if (video.kind === 'file') {
    const v = document.createElement('video');
    Object.assign(v, { src: video.src, controls: true, autoplay: true, playsInline: true });
    v.addEventListener('error', onError);
    return v;
  }
  const f = document.createElement('iframe');
  const url = new URL(video.src);
  url.searchParams.set('autoplay', '1');
  Object.assign(f, { src: url.href, title: 'فيديو من ناسا', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin' });
  return f;
};
