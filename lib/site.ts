import settings from '@/data/settings.json';
/** Edited in the dashboard under Homepage & menus, Business contact settings. */
const C = settings.contact;
export const SITE = {
  name: 'Water Equation Solar',
  legal: 'Water Equation & Solar System Ltd',
  tagline: 'All About Your Flow.',
  // The shop answers on www. Canonical tags, sitemaps and structured data must all use that address.
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.waterequationsolar.com').replace(/\/$/, '').replace('//waterequationsolar.com', '//www.waterequationsolar.com'),
  phone: C.phone, tel: '+' + C.phone.replace(/\D/g, ''), wa: C.whatsapp.replace(/\D/g, ''), email: C.email, address: C.address, hours: C.hours,
  facebook: C.facebook, tiktok: C.tiktok, youtube: C.youtube, map: C.map,
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.785878579932!2d36.83601607306225!3d-1.3034765356411446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f4f22b1f34617%3A0xdf59e44603842acc!2sWater%20Equation%20%26%20Solar%20System!5e0!3m2!1sen!2ske!4v1797856532006!5m2!1sen!2ske',
};
export const SUPABASE_IMAGES = 'https://filduybotjipdbrsvouj.supabase.co/storage/v1/object/public/site-images/';
export const abs = (path: string) => SITE.url + path;
export const wa = (text: string) => `https://wa.me/${SITE.wa}?text=${encodeURIComponent(text)}`;
export const ksh = (n: number) => 'KSh ' + Math.round(n).toLocaleString('en-US');

const WP = /https?:\/\/(?:www\.)?waterequationsolar\.com\/wp-content\/uploads\//i;
/** Old WordPress upload URL -> the copy in Supabase Storage. */
export function img(src: string): string {
  if (!WP.test(src)) return src;
  let p = src.replace(WP, '');
  try { p = decodeURIComponent(p); } catch {}
  return SUPABASE_IMAGES + p.normalize('NFKD').replace(/[^A-Za-z0-9._/-]+/g, '-');
}
export function decode(s: string): string {
  const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };
  return s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/gi, (m, n) => named[n.toLowerCase()] ?? m);
}
export const plain = (h: string) => decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
export function cut(t: string, n = 155): string {
  if (t.length <= n) return t;
  const ends = [...t.slice(0, n + 1).matchAll(/[.!?](?= )/g)].map((m) => m.index! + 1);
  if (ends.length && ends[ends.length - 1] > 70) return t.slice(0, ends[ends.length - 1]);
  return t.slice(0, n).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '…';
}

/** Alt text built from the page or product title. Keeps a written alt when it says something, and drops file names. */
export function autoAlt(title: string, written = '', detail = ''): string {
  const w = decode(written).trim();
  const useless = w.length < 8 || /^(img|dsc|image|photo|screenshot|whatsapp|untitled|download)\b|\.(jpe?g|png|webp)$|[a-f0-9]{8}-|\d{6,}|_n\b/i.test(w);
  if (!useless) return w.replace(/\s+/g, ' ');
  return detail && !title.toLowerCase().includes(detail.toLowerCase()) ? `${title}: ${detail}` : title;
}

export type W = 96 | 160 | 320 | 480 | 640 | 828 | 1200;
/** Marks a picture for scripts/images.mjs, which swaps the mark for a ready-made WebP file, or for the original if that cannot be made. `card` trims blank margins so the product fills a square card. */
export const webp = (src: string, w: W, card = false) => (/\.svg$/i.test(src) || process.env.NODE_ENV === 'development' ? src : `/_pic?url=${encodeURIComponent(src)}&w=${w}${card ? '&c=1' : ''}`);
/** Full address of our own copy of a picture, for Google. Supabase tells search engines not to index the copies on its address. The build swaps this for the finished file. */
export const ownPic = (src: string, card = true) => { const u = webp(img(src), 828, card); return u.startsWith('/') ? abs(u) : u; };
export const srcset = (src: string, widths: W[], card = false) => (/\.svg$/i.test(src) ? undefined : widths.map((w) => `${webp(src, w, card)} ${w}w`).join(', '));
