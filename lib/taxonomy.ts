/**
 * Topical map, core section: what Water Equation Solar sells.
 * Each product belongs to exactly one type, chosen by rules below, so a pump can never sit under a solar panel category.
 */
export type Cat = { slug: string; name: string; short?: string; icon: string; intro: string; children?: Cat[]; quoteOnly?: boolean; topic: string; service?: string; synonyms?: string[] };

export const CATEGORIES: Cat[] = [
  { slug: 'water-pumps', name: 'Water Pumps', icon: 'pump', topic: 'water-pumps', service: 'borehole-pumps-installation-in-kenya',
    intro: 'Borehole, solar and diesel water pumps for homes, farms and institutions. Start with your borehole depth, water level and daily demand, then compare motor size, brand and price.',
    synonyms: ['water pumps', 'water pump'],
    children: [
      { slug: 'submersible-borehole-pumps', name: 'Submersible Borehole Pumps', icon: 'pump', topic: 'water-pumps', intro: 'Submersible pumps that sit below the water level in a borehole and push water up to a tank or tower. Match the pump to tested yield, total head and casing diameter.', synonyms: ['submersible pumps', 'submersible pump', 'borehole pumps', 'borehole pump', 'submersible water pumps', 'submersible water pump', 'submersible borehole pump'] },
      { slug: 'solar-water-pump', name: 'Solar Water Pumps', icon: 'solarpump', topic: 'solar-pumps', intro: 'Pumps that run from solar panels, with a pump inverter or a DC controller. They suit irrigation, livestock and sites with weak or no grid power.', synonyms: ['solar water pumps', 'solar water pump', 'solar pumps', 'solar pump', 'solar-powered water pumps', 'solar water pumping systems'] },
      { slug: 'pump-motors', name: 'Pump Motors', icon: 'motor', topic: 'water-pumps', intro: 'Submersible motors for new boreholes and replacements. Check kilowatts, phase, frame size and rated current against your pump end before ordering.', synonyms: ['submersible motors', 'submersible motor', 'pump motor', 'pump motors'] },
      { slug: 'diesel-water-pumps', name: 'Diesel Water Pumps', icon: 'fuel', topic: 'water-pumps', intro: 'Engine-driven pumps for irrigation, dewatering and moving large volumes where there is no reliable electricity.', synonyms: ['diesel water pumps', 'diesel water pump', 'diesel pumps'] },
    ] },
  { slug: 'solar-panels', name: 'Solar Panels', icon: 'panel', topic: 'solar-power', service: 'solar-panels-installation-in-kenya',
    intro: 'Monocrystalline solar panels from 200W to 750W for rooftops, solar pumping and backup systems. Compare wattage, brand and price per panel.',
    synonyms: ['solar panels', 'solar panel', 'solar modules', 'pv panels'],
    children: [
      { slug: 'solar-panels-under-500w', name: 'Under 500W Panels', icon: 'panel', topic: 'solar-power', intro: 'Panels from 200W to 480W for small roofs, water heating support, lighting and replacements in older arrays.' },
      { slug: 'solar-panels-500w-to-575w', name: '500W to 575W Panels', icon: 'panel', topic: 'solar-power', intro: 'Mid-to-high output monocrystalline panels used in most new home, business and pumping systems.' },
      { slug: 'solar-panels-580w-and-above', name: '580W and Above Panels', icon: 'panel', topic: 'solar-power', intro: 'High-output panels that need fewer modules for the same array size. Check roof loading, frame size and inverter current limits first.' },
      { slug: 'solar-panel-ranges', name: 'Panel Ranges by Brand', icon: 'panel', topic: 'solar-power', intro: 'Choose by manufacturer when you already know the brand your installer prefers, then confirm the wattage on your quote.' },
    ] },
  { slug: 'solar-inverters', name: 'Inverters & Controllers', short: 'Inverters', icon: 'inverter', topic: 'solar-power',
    intro: 'Solar pump inverters, hybrid inverters and pump controllers. Size the inverter to the motor nameplate or household load, then check the solar input limits.',
    synonyms: ['solar inverters', 'solar inverter', 'inverters'],
    children: [
      { slug: 'solar-pump-inverters', name: 'Solar Pump Inverters', icon: 'inverter', topic: 'solar-pumps', intro: 'Variable-speed drives that run three-phase borehole motors directly from solar panels, often with grid or generator as a second supply.', synonyms: ['solar pump inverters', 'solar pump inverter', 'pump inverter', 'solar pump controller', 'solar pump controllers', 'solar pumping inverter', 'sunverter'] },
      { slug: 'hybrid-inverters', name: 'Hybrid Inverters', icon: 'inverter', topic: 'solar-power', intro: 'Inverters that combine solar, battery and grid for homes and offices that need backup power.', synonyms: ['hybrid inverter', 'hybrid inverters'] },
    ] },
  { slug: 'solar-batteries', name: 'Batteries & Backup', short: 'Batteries', icon: 'battery', topic: 'solar-power',
    intro: 'Lithium batteries and complete power backup systems. Work out the energy you need overnight in kilowatt-hours before choosing a capacity.',
    synonyms: ['solar batteries', 'solar battery', 'lithium batteries', 'lithium battery'],
    children: [
      { slug: 'lithium-batteries', name: 'Lithium Batteries', icon: 'battery', topic: 'solar-power', intro: 'Lithium storage for solar homes and businesses, from 5kWh upwards.' },
      { slug: 'power-backup-systems', name: 'Power Backup Systems', icon: 'zap', topic: 'solar-power', intro: 'Inverter and battery packages that keep essential circuits running during outages.', synonyms: ['power backup systems', 'power backup system', 'backup power system'] },
    ] },
  { slug: 'solar-water-heater', name: 'Solar Water Heaters', short: 'Water Heaters', icon: 'heater', topic: 'solar-water-heating',
    intro: 'Solar water heaters for homes, apartments and hotels. Choose capacity by the number of people using hot water, and check your roof and water quality.',
    synonyms: ['solar water heaters', 'solar water heater', 'solar water heating', 'solar water heating systems'] },
  { slug: 'borehole-supplies', name: 'Borehole Supplies', short: 'Borehole', icon: 'pipe', topic: 'boreholes', service: 'borehole-pumps-installation-in-kenya',
    intro: 'Pipes and cable for equipping or servicing a borehole. Match pipe size to flow and cable size to motor current and depth.',
    children: [
      { slug: 'borehole-pipes', name: 'Borehole Pipes', icon: 'pipe', topic: 'boreholes', intro: 'uPVC drop pipes for submersible pump installations, sold per length.', synonyms: ['borehole pipes', 'borehole pipe', 'drop pipes', 'uPVC borehole pipes'] },
      { slug: 'submersible-cable', name: 'Submersible Cable', icon: 'cable', topic: 'boreholes', intro: 'Drop cable for submersible motors. The right size depends on motor current and the full run from the control panel to the pump.', synonyms: ['submersible cable', 'submersible cables', 'drop cable'] },
    ] },
  { slug: 'cable-management', name: 'Cable Management', short: 'Cabling', icon: 'cable', topic: 'solar-power',
    intro: 'Cable trays and trunking that keep electrical wiring supported, separated and protected.',
    synonyms: ['cable trays', 'cable trunking', 'cable tray'] },
  // Categories you already serve and write about but had no shop page for. Not indexed until they hold products.
  { slug: 'steel-water-tanks', name: 'Steel Water Tanks', icon: 'tank', topic: 'tanks', quoteOnly: true, service: 'fabricated-steel-water-tank-installation-in-kenya', intro: 'Pressed steel, galvanized and mesh water tanks made to order. Tell us the capacity, tower height and county and we will quote.' },
  { slug: 'irrigation-equipment', name: 'Irrigation Equipment', icon: 'drop', topic: 'irrigation', quoteOnly: true, service: 'irrigation-equipment-installation-in-kenya', intro: 'Drip kits, rain hose, sprinklers and filters, designed around your crop, acreage and water source.' },
  { slug: 'water-purification-systems', name: 'Water Purification', icon: 'filter', topic: 'water-treatment', quoteOnly: true, service: 'water-purification-systems-installation-in-kenya', intro: 'Treatment systems chosen from a water test, for homes, schools, hotels and borehole owners.' },
  { slug: 'dam-liners', name: 'Dam Liners', icon: 'waves', topic: 'irrigation', quoteOnly: true, intro: 'Dam liners for water pans, fish ponds and farm reservoirs, sized from your pond length, width and depth.' },
  { slug: 'greenhouses-and-dryers', name: 'Greenhouses & Solar Dryers', icon: 'sprout', topic: 'irrigation', quoteOnly: true, intro: 'Metallic greenhouses, covers and solar dryers for vegetables, fruit and coffee.' },
];
export const ALL_CATS: (Cat & { parent?: Cat })[] = CATEGORIES.flatMap((c) => [c, ...(c.children ?? []).map((k) => ({ ...k, parent: c }))]);
export const catBySlug = new Map(ALL_CATS.map((c) => [c.slug, c]));

/** First rule that matches the product name wins. */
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

export const BRANDS: { slug: string; name: string; test: RegExp; aliases: string[] }[] = [
  { slug: 'grundfos-pump', name: 'Grundfos', test: /grundfos/i, aliases: ['grundfos-pumps', 'grundfos'] },
  { slug: 'empower-pumps', name: 'Empower', test: /empower/i, aliases: ['empower'] },
  { slug: 'genvik-pumps', name: 'Genvik', test: /genvik/i, aliases: [] },
  { slug: 'franklin-pumps', name: 'Franklin', test: /franklin/i, aliases: ['franklin'] },
  { slug: 'cri-pumps', name: 'CRI', test: /\bcri\b/i, aliases: ['cri'] },
  { slug: 'rg-pumps', name: 'RG', test: /\brg\b/i, aliases: ['rg', 'rg-water-pumps'] },
  { slug: 'varuna-pumps', name: 'Varuna', test: /varuna/i, aliases: [] },
  { slug: 'pedrollo', name: 'Pedrollo', test: /pedrollo/i, aliases: [] },
  { slug: 'dayliff', name: 'Dayliff', test: /dayliff/i, aliases: [] },
  { slug: 'veichi', name: 'Veichi', test: /veichi|sunverter/i, aliases: [] },
  { slug: 'hober', name: 'Hober', test: /hober/i, aliases: ['hober-inverter'] },
  { slug: 'srne', name: 'SRNE', test: /srne/i, aliases: ['srne-battery', 'srne-inverter', 'srne-inverters', 'srne-lithium-battery'] },
  { slug: 'jinko-solar', name: 'Jinko Solar', test: /jinko|jkm/i, aliases: [] },
  { slug: 'ja-solar', name: 'JA Solar', test: /\bja\b/i, aliases: ['ja-mono'] },
  { slug: 'longi-solar', name: 'Longi Solar', test: /longi|himo/i, aliases: [] },
  { slug: 'canadian-solar', name: 'Canadian Solar', test: /canadian/i, aliases: [] },
  { slug: 'phoenix-solar', name: 'Phoenix Solar', test: /phoenix/i, aliases: ['phoenix-solar-heater'] },
  { slug: 'renepv-solar', name: 'RenePV Solar', test: /renepv/i, aliases: [] },
  { slug: 'hanti', name: 'Hanti', test: /hanti/i, aliases: ['hanti-solar'] },
  { slug: 'seven-ss', name: 'Seven SS', test: /seven ss/i, aliases: ['seven-ss-stars'] },
  { slug: 'solarmax', name: 'Solarmax', test: /solarmax/i, aliases: [] },
];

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
