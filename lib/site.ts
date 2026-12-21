export const SITE = {
  name: 'Water Equation Solar',
  legal: 'Water Equation & Solar System Ltd',
  tagline: 'All About Your Flow.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://waterequationsolar.com').replace(/\/$/, ''),
  phone: '+254 738 344 112',
  tel: '+254738344112',
  wa: '254738344112',
  email: 'info@waterequationsolar.com',
  address: 'Avon Business Park, Industrial Area, Nairobi',
  hours: 'Mon to Fri, 9am to 5pm',
  facebook: 'https://web.facebook.com/waterequationsolarsystem',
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
