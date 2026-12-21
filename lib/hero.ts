import { productBySlug, type Product } from './catalog';
/**
 * Home page banner. `photo` is the position in the product's gallery (0 = first): pick a real, large photo (800 px or more).
 * `focus` is the part to keep in view when the photo is cropped. The facts come from each product's own page.
 */
const SLIDES: { slug: string; title: [string, string]; photo: number; focus: string; facts: string[] }[] = [
  { slug: 'empower-pump-7-5kw-10hp', title: ['Empower Borehole', 'Pump 7.5kW 10HP'], photo: 1, focus: '30% 12%', facts: ['7.5kW (10HP) motor class', 'Three-phase, 380 to 415V', 'For farm storage and irrigation'] },
  { slug: 'jinko-solar-555w-solar-panel', title: ['Jinko Tiger Neo', '555W Solar Panel'], photo: 1, focus: '50% 78%', facts: ['N-type monocrystalline cells', 'About 21.48% efficiency', '30-year power warranty'] },
  { slug: 'seven-ss-solar-water-heater', title: ['Seven SS Solar', 'Water Heater'], photo: 0, focus: '64% 50%', facts: ['150L, 200L and 300L options', 'Gravity-feed or pressurised', 'For homes and guesthouses'] },
  { slug: '600w-solar-panel', title: ['JA Solar 600W', 'Bifacial Panel'], photo: 1, focus: '60% 22%', facts: ['600W rated output', 'Bifacial TOPCon cells', 'For rooftops, farms and pumping'] },
  { slug: 'varuna-pump-prices-in-nairobi', title: ['Varuna Borehole', '& Farm Pumps'], photo: 0, focus: '50% 10%', facts: ['Submersible and borehole models', 'For homes, farms and industry', 'Sized to your borehole'] },
];
export const heroSlides = SLIDES.flatMap((s) => { const p: Product | undefined = productBySlug.get(s.slug); return p ? [{ ...s, p, image: p.images[s.photo] ?? p.images[0] }] : []; });
