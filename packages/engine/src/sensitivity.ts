/**
 * Birth-time sensitivity: for each chart factor, the range of birth instants
 * that gives the same result. Birth times are usually approximate, so this shows
 * how much of the chart can be trusted.
 */
import { navamsaOf, padaOf, rashiOf, nakshatraOf } from './angles';
import type { AyanamsaId } from './ayanamsa';
import { lagnaLongitude } from './kundli';
import { siderealLongitude } from './positions';
import { zonedToUtc, type LocalDateTime, type Place } from './time';

export type SensitivityFactor = 'lagna' | 'navamsaLagna' | 'moonSign' | 'moonNakshatra' | 'moonPada';

export interface SensitivityItem {
  factor: SensitivityFactor;
  /** Value at the given birth time: sign 1–12, nakshatra 1–27 or pada 1–4. */
  value: number;
  /** Earliest instant with the same value; null if beyond the search range. */
  from: Date | null;
  /** Latest instant with the same value; null if beyond the search range. */
  to: Date | null;
}

const MIN = 60_000;

/** Same-value window around t0 for a step function `key`, to 1-second precision. */
export function stableWindow(key: (ms: number) => number, t0: number, stepMs: number, maxMs: number) {
  const k0 = key(t0);
  const edge = (dir: 1 | -1): number | null => {
    let inside = t0;
    for (let d = stepMs; d <= maxMs; d += stepMs) {
      const probe = t0 + dir * d;
      if (key(probe) !== k0) {
        let lo = inside;
        let hi = probe;
        while (Math.abs(hi - lo) > 1000) {
          const mid = (lo + hi) / 2;
          if (key(mid) === k0) lo = mid;
          else hi = mid;
        }
        return Math.round(lo);
      }
      inside = probe;
    }
    return null;
  };
  return { value: k0, from: edge(-1), to: edge(1) };
}

export function birthTimeSensitivity(
  birth: { local: LocalDateTime; place: Place },
  opts: { ayanamsa?: AyanamsaId } = {},
): SensitivityItem[] {
  const id = opts.ayanamsa ?? 'lahiri';
  const t0 = zonedToUtc(birth.local, birth.place.timezone).getTime();
  const lagna = (ms: number) => lagnaLongitude(new Date(ms), birth.place, id);
  const moon = (ms: number) => siderealLongitude('Moon', new Date(ms), id);

  const defs: [SensitivityFactor, (ms: number) => number, number, number][] = [
    ['lagna', (ms) => rashiOf(lagna(ms)) + 1, 2 * MIN, 8 * 60 * MIN],
    ['navamsaLagna', (ms) => navamsaOf(lagna(ms)) + 1, MIN, 3 * 60 * MIN],
    ['moonSign', (ms) => rashiOf(moon(ms)) + 1, 20 * MIN, 72 * 60 * MIN],
    ['moonNakshatra', (ms) => nakshatraOf(moon(ms)), 15 * MIN, 36 * 60 * MIN],
    ['moonPada', (ms) => (nakshatraOf(moon(ms)) - 1) * 4 + padaOf(moon(ms)), 5 * MIN, 12 * 60 * MIN],
  ];
  return defs.map(([factor, key, step, max]) => {
    const w = stableWindow(key, t0, step, max);
    const value = factor === 'moonPada' ? ((w.value - 1) % 4) + 1 : w.value;
    return { factor, value, from: w.from === null ? null : new Date(w.from), to: w.to === null ? null : new Date(w.to) };
  });
}
