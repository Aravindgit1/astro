import {
  birthTimeSensitivity, kundli, manglik, vimshottari,
  type Kundli, type ManglikResult, type SensitivityItem, type Vimshottari,
} from '@astro/engine';
import type { BirthInput } from '@/components/BirthForm';
import { fromIso } from './dates';

export interface Report {
  kundli: Kundli;
  dasha: Vimshottari;
  manglik: ManglikResult;
  moonLongitude: number;
  timezone: string;
  sensitivity: SensitivityItem[];
}

/** Full birth report, or null if the input is incomplete. */
export function report(input: BirthInput): Report | null {
  const d = fromIso(input.date);
  const t = /^(\d{1,2}):(\d{2})/.exec(input.time);
  if (!d || !t || !input.city) return null;
  const birth = { local: { ...d, hour: +t[1], minute: +t[2] }, place: input.city };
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

/** Degrees as 12°34′. */
export function dms(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}′`;
}
