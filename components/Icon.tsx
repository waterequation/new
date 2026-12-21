import { Battery, Cable, Droplet, Droplets, Filter, Fuel, Gauge, Heater, PanelsTopLeft, Pipette, Sprout, SunMedium, Cylinder, Waves, Zap, Cog, type LucideIcon } from 'lucide-react';
const MAP: Record<string, LucideIcon> = { pump: Droplets, solarpump: SunMedium, motor: Cog, fuel: Fuel, panel: PanelsTopLeft, inverter: Gauge, battery: Battery, zap: Zap, heater: Heater, pipe: Pipette, cable: Cable, tank: Cylinder, drop: Droplet, filter: Filter, waves: Waves, sprout: Sprout };
export function Icon({ name, size = 20 }: { name: string; size?: number }) { const I = MAP[name] ?? Droplet; return <I size={size} strokeWidth={1.7} aria-hidden />; }
export function WhatsApp({ size = 20, weight = 1.7 }: { size?: number; weight?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3.5 20.5 5 16.2A8.6 8.6 0 1 1 8.3 19.3z" /><path d="M9 8.6c0 3.6 2.8 6.4 6.4 6.4l.9-1.7-2-1.1-.9.9a5 5 0 0 1-2.500-2.500l.9-.9-1.100-2z" /></svg>;
}
