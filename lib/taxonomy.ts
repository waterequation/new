import data from '../data/taxonomy.json' with { type: 'json' };
/**
 * Topical map, core section: what Water Equation Solar sells.
 * Each product belongs to exactly one type, chosen by rules below, so a pump can never sit under a solar panel category.
 */
export type Cat = { slug: string; name: string; short?: string; icon: string; intro: string; children?: Cat[]; quoteOnly?: boolean; topic: string; service?: string; synonyms?: string[]; nav?: boolean; guide?: string };

type Row = { slug: string; name: string; short: string | null; parent_slug: string | null; intro: string; icon: string; topic: string; service: string | null; synonyms: string[]; quote_only: boolean; show_in_nav: boolean; position: number; guide?: string };
/** Categories and brands are edited in the dashboard and saved to data/taxonomy.json by scripts/sync.mjs. */
const rows = [...(data.categories as Row[])].sort((a, b) => a.position - b.position);
const cat = (r: Row): Cat => { const kids = rows.filter((k) => k.parent_slug === r.slug).map(cat); return { slug: r.slug, name: r.name, icon: r.icon, topic: r.topic, intro: r.intro, nav: r.show_in_nav, ...(r.guide && { guide: r.guide }), ...(r.short && { short: r.short }), ...(r.service && { service: r.service }), ...(r.synonyms?.length && { synonyms: r.synonyms }), ...(r.quote_only && { quoteOnly: true }), ...(kids.length && { children: kids }) }; };
export const CATEGORIES: Cat[] = rows.filter((r) => !r.parent_slug).map(cat);
export const ALL_CATS: (Cat & { parent?: Cat })[] = CATEGORIES.flatMap((c) => [c, ...(c.children ?? []).map((k) => ({ ...k, parent: c }))]);
export const catBySlug = new Map(ALL_CATS.map((c) => [c.slug, c]));

/** Used when a product has no category yet. First rule that matches the name wins. */
export function typeFor(name: string): string {
  const n = name.toLowerCase();
  const w = Number(n.match(/(\d{3})\s?(?:w\b|watts)/)?.[1] ?? 0);
  if (/cable tray|trunking/.test(n)) return 'cable-management';
  if (/submersible cable/.test(n)) return 'submersible-cable';
  if (/pipe/.test(n)) return 'borehole-pipes';
  if (/backup/.test(n)) return 'power-backup-systems';
  if (/battery/.test(n)) return 'lithium-batteries';
  if (/(pump|pumping).*(inverter|controller)|sunverter|veichi|hober/.test(n)) return 'solar-pump-inverters';
  if (/inverter/.test(n)) return 'hybrid-inverters';
  if (/heater|heating|solar water \d+l/.test(n)) return 'solar-water-heater';
  if (/motor/.test(n) && !/pump end/.test(n)) return 'pump-motors';
  if (/diesel/.test(n)) return 'diesel-water-pumps';
  if (/solar.*pump|pump.*solar/.test(n)) return 'solar-water-pump';
  if (/pump/.test(n)) return 'submersible-borehole-pumps';
  if (w >= 580) return 'solar-panels-580w-and-above';
  if (w >= 500) return 'solar-panels-500w-to-575w';
  if (w) return 'solar-panels-under-500w';
  return 'solar-panel-ranges';
}

export const BRANDS: { slug: string; name: string; test: RegExp; aliases: string[]; guide: string }[] = [...data.brands].sort((a, b) => a.position - b.position).map((b) => ({ slug: b.slug, name: b.name, aliases: b.aliases as string[], guide: (b as { guide?: string }).guide ?? '', test: new RegExp(`\\b(?:${b.match || b.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![a-z])`, 'i') }));

/** Outer section: guide topics, each pointing back to the shop category it supports. */
export const TOPICS: { slug: string; name: string; intro: string; cats: string[]; service?: string }[] = [
  { slug: 'solar-pumps', name: 'Solar Water Pumping', cats: ['solar-water-pump', 'solar-pump-inverters'], intro: 'How to size, choose, install and maintain a solar pump for a farm, home or borehole in Kenya.', service: 'solar-water-pumping-solutions-in-kenya' },
  { slug: 'water-pumps', name: 'Water Pumps', cats: ['water-pumps', 'submersible-borehole-pumps', 'pump-motors'], intro: 'Pump types, brands, prices and installation advice for Kenyan homes, farms and institutions.', service: 'borehole-pumps-installation-in-kenya' },
  { slug: 'boreholes', name: 'Boreholes', cats: ['submersible-borehole-pumps', 'borehole-pipes', 'submersible-cable'], intro: 'Surveys, permits, casing, yield tests, water quality and keeping a borehole productive.', service: 'borehole-pumps-installation-in-kenya' },
  { slug: 'solar-power', name: 'Solar Power', cats: ['solar-panels', 'solar-inverters', 'solar-batteries'], intro: 'Panels, inverters, batteries and system sizing explained with Kenyan prices and conditions.', service: 'solar-panels-installation-in-kenya' },
  { slug: 'solar-water-heating', name: 'Solar Water Heating', cats: ['solar-water-heater'], intro: 'Choosing and running a solar water heater in Nairobi and across Kenya.', service: 'solar-water-heater-installation' },
  { slug: 'tanks', name: 'Water Tanks & Towers', cats: ['steel-water-tanks'], intro: 'Steel, mesh, plastic and underground tanks: costs, installation, towers and cleaning.', service: 'fabricated-steel-water-tank-installation-in-kenya' },
  { slug: 'irrigation', name: 'Irrigation & Farming', cats: ['irrigation-equipment', 'dam-liners', 'greenhouses-and-dryers', 'solar-water-pump'], intro: 'Drip, sprinklers, rain hose, dam liners, greenhouses and crop guides for Kenyan farmers.', service: 'irrigation-equipment-installation-in-kenya' },
  { slug: 'water-treatment', name: 'Water Treatment', cats: ['water-purification-systems'], intro: 'Water testing, hard water and purification for borehole and mains supplies.', service: 'water-purification-systems-installation-in-kenya' },
];

export const SERVICES = [
  { key: 'borehole-pumps', slug: 'borehole-pumps-installation-in-kenya', name: 'Borehole Pump Installation', icon: 'pump', blurb: 'Pump selection, lowering, wiring and testing for new and existing boreholes.', image: 'https://waterequationsolar.com/wp-content/uploads/2025/02/300-6-1024x1024.jpg' },
  { key: 'solar-panels', slug: 'solar-panels-installation-in-kenya', name: 'Solar Panel Installation', icon: 'panel', blurb: 'Solar energy systems for homes, businesses and farms, sized to your load.', image: 'https://waterequationsolar.com/wp-content/uploads/2025/02/300-1-1024x1024.jpg' },
  { key: 'water-purification-systems', slug: 'water-purification-systems-installation-in-kenya', name: 'Water Purification', icon: 'filter', blurb: 'Water testing, system design, installation and servicing.', image: 'https://waterequationsolar.com/wp-content/uploads/2026/02/54.jpeg' },
  { key: 'irrigation-equipment', slug: 'irrigation-equipment-installation-in-kenya', name: 'Irrigation Installation', icon: 'drop', blurb: 'Drip and sprinkler systems designed for your crop and water source.', image: 'https://waterequationsolar.com/wp-content/uploads/2025/03/drip-irrigation-kenya-768x1024.jpg' },
  { key: 'fabricated-steel-water-tank', slug: 'fabricated-steel-water-tank-installation-in-kenya', name: 'Steel Water Tank Fabrication', icon: 'tank', blurb: 'Custom-built steel tanks and towers for durable water storage.', image: 'https://waterequationsolar.com/wp-content/uploads/2025/02/300-7-1024x1024.jpg' },
];
