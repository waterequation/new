import type { CSSProperties } from 'react';
import { srcset, webp, type W } from '@/lib/site';
type P = { src: string; alt: string; width: number; height: number; sizes: string; widths: W[]; priority?: boolean; later?: boolean; eager?: boolean; card?: boolean; className?: string; style?: CSSProperties };
/** WebP picture in a few sizes. `later` keeps it from loading until the script asks for it. */
export function Img({ src, alt, width, height, sizes, widths, priority, later, eager, card, className }: P) {
  const set = srcset(src, widths, card), one = webp(src, widths[widths.length - 1], card);
  if (later) return <img data-src={one} data-srcset={set} data-sizes={sizes} alt={alt} width={width} height={height} className={className} decoding="async" />;
  return <img src={one} srcSet={set} sizes={sizes} alt={alt} width={width} height={height} className={className} loading={priority || eager ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />;
}
