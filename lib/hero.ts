import settings from '@/data/settings.json';
import { productBySlug, type Product } from './catalog';
/**
 * Home page banner. `photo` is the position in the product's gallery (0 = first): pick a real, large photo (800 px or more).
 * `focus` is the part to keep in view when the photo is cropped. The facts come from each product's own page.
 */
const SLIDES = settings.home.slides as unknown as { slug: string; title: [string, string]; photo: number; focus: string; facts: string[] }[];
export const heroSlides = SLIDES.flatMap((s) => { const p: Product | undefined = productBySlug.get(s.slug); return p ? [{ ...s, p, image: p.images[s.photo] ?? p.images[0] }] : []; });
