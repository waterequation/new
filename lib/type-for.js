/** Suggests a category from the product name. First rule that matches the name wins. */
export function typeFor(name) {
  const n = name.toLowerCase();
  const w = Number(n.match(/(\d{3})\s?(?:w\b|watts)/)?.[1] ?? 0);
  if (/flood light|street light|solar light|security light/.test(n)) return 'solar-lights';
  if (/liner/.test(n)) return 'dam-liners';
  if (/water meter/.test(n)) return 'water-meters';
  if (/control box|joint kit/.test(n)) return 'pump-accessories';
  if (/reverse osmosis|\bro\b|purif|water filter|softener/.test(n)) return 'water-purification-systems';
  if (/drip|sprinkler|rain ?gun|layflat|rain hose|irrigation kit/.test(n)) return 'irrigation-equipment';
  if (/cable tray|trunking/.test(n)) return 'cable-management';
  if (/submersible cable/.test(n)) return 'submersible-cable';
  if (/pipe/.test(n)) return 'borehole-pipes';
  if (/backup/.test(n)) return 'power-backup-systems';
  if (/charge controller/.test(n)) return 'solar-charge-controllers';
  if (/battery/.test(n)) return 'lithium-batteries';
  if (/(pump|pumping).*(inverter|controller)|sunverter|veichi|hober/.test(n)) return 'solar-pump-inverters';
  if (/inverter/.test(n)) return 'hybrid-inverters';
  if (/heater|heating|solar water \d+l/.test(n)) return 'solar-water-heater';
  if (/motor/.test(n) && !/pump end/.test(n)) return 'pump-motors';
  if (/diesel/.test(n)) return 'diesel-water-pumps';
  if (/petrol/.test(n)) return 'petrol-water-pumps';
  if (/drainage|sewage|dirty water/.test(n)) return 'drainage-sewage-pumps';
  if (/booster|pressure pump|shower pump/.test(n)) return 'booster-pumps';
  if (/solar.*pump|pump.*solar/.test(n)) return 'solar-water-pump';
  if (/pump/.test(n)) return 'submersible-borehole-pumps';
  if (w >= 580) return 'solar-panels-580w-and-above';
  if (w >= 500) return 'solar-panels-500w-to-575w';
  if (w) return 'solar-panels-under-500w';
  return 'solar-panel-ranges';
}
