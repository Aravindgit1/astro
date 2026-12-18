/** Vimshottari Dasha (§6.12). */
import type { Graha } from '@astro/data';
import { NAKSHATRA_SPAN, norm360 } from './angles';
import { DAY_MS } from './time';

export const DASHA_LORDS: Graha[] = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
export const DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];

export interface DashaPeriod {
  lord: Graha;
  start: Date;
  end: Date;
}

export interface Mahadasha extends DashaPeriod {
  antardashas: DashaPeriod[];
}

export interface Vimshottari {
  /** Mahadasha running at birth. */
  birthLord: Graha;
  /** Years of the first Mahadasha still remaining at birth. */
  balanceYears: number;
  /**
   * 9 Mahadashas (120 years). The first one starts at its theoretical start
   * (before birth), so its Antardashas line up with tradition.
   */
  mahadashas: Mahadasha[];
}

export interface DashaOptions {
  /** Length of a dasha year in days. Default 365.25. */
  yearDays?: number;
}

export function vimshottari(moonSiderealLon: number, birth: Date, opts: DashaOptions = {}): Vimshottari {
  const yearMs = (opts.yearDays ?? 365.25) * DAY_MS;
  const lon = norm360(moonSiderealLon);
  const n = Math.floor(lon / NAKSHATRA_SPAN);
  const first = n % 9;
  const elapsedFraction = (lon - n * NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const firstYears = DASHA_YEARS[first];
  const balanceYears = (1 - elapsedFraction) * firstYears;

  let cursor = birth.getTime() - elapsedFraction * firstYears * yearMs;
  const mahadashas: Mahadasha[] = [];
  for (let i = 0; i < 9; i++) {
    const md = (first + i) % 9;
    const mdYears = DASHA_YEARS[md];
    const mdStart = cursor;
    const antardashas: DashaPeriod[] = [];
    let adCursor = mdStart;
    for (let j = 0; j < 9; j++) {
      const ad = (md + j) % 9;
      const adMs = ((mdYears * DASHA_YEARS[ad]) / 120) * yearMs;
      antardashas.push({ lord: DASHA_LORDS[ad], start: new Date(adCursor), end: new Date(adCursor + adMs) });
      adCursor += adMs;
    }
    cursor = mdStart + mdYears * yearMs;
    mahadashas.push({ lord: DASHA_LORDS[md], start: new Date(mdStart), end: new Date(cursor), antardashas });
  }
  return { birthLord: DASHA_LORDS[first], balanceYears, mahadashas };
}

/** Mahadasha and Antardasha running at `now`. */
export function currentDasha(v: Vimshottari, now: Date): { mahadasha: Mahadasha; antardasha: DashaPeriod } | null {
  const md = v.mahadashas.find((m) => m.start <= now && now < m.end);
  if (!md) return null;
  const ad = md.antardashas.find((a) => a.start <= now && now < a.end);
  return ad ? { mahadasha: md, antardasha: ad } : null;
}
