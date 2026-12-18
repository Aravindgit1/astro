import type { City } from '@astro/data';
import {
  birthTimeSensitivity, kundli, manglik, vimshottari,
  type CivilDate, type Kundli, type ManglikResult, type SensitivityItem, type Vimshottari,
} from '@astro/engine';

export interface BirthInput {
  name: string;
  date: CivilDate | null;
  time: { hour: number; minute: number } | null;
  city: City | null;
}
export const emptyBirth = (): BirthInput => ({ name: '', date: null, time: null, city: null });

export interface Report {
  kundli: Kundli;
  dasha: Vimshottari;
  manglik: ManglikResult;
  moonLongitude: number;
  timezone: string;
  sensitivity: SensitivityItem[];
}

export function report(input: BirthInput): Report | null {
  if (!input.date || !input.time || !input.city) return null;
  const birth = { local: { ...input.date, ...input.time }, place: input.city };
  const k = kundli(birth);
  const moon = k.planets.find((p) => p.graha === 'Moon')!.longitude;
  return {
    kundli: k,
    dasha: vimshottari(moon, k.utc),
    manglik: manglik(k),
    moonLongitude: moon,
    timezone: input.city.timezone,
    sensitivity: birthTimeSensitivity(birth),
  };
}

export function dms(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}′`;
}
