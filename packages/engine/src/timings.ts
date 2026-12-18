/**
 * Durmuhurtam, Varjyam (Tyajyam) and Amrit Kaal — timings shown in South Indian
 * Panchangams.
 *
 * Durmuhurtam: fixed muhurtas (1/15 of daytime or night) by weekday.
 * Varjyam / Amrit Kaal: a 4-ghati window (4/60 of the nakshatra's length) starting
 * a fixed number of ghatis into each nakshatra, scaled to that nakshatra's
 * actual duration.
 *
 * NOTE: the Varjyam and Amrit Kaal start-ghati tables differ slightly between
 * sources and must be cross-checked against two references before release.
 */
import { divide } from './choghadiya';
import type { Period } from './kaal';
import type { Span } from './panchang';
import type { VedicDay } from './sun';

/** 1-based day muhurtas that are Durmuhurtam, by weekday (0 = Sunday). */
export const DURMUHURTA_DAY: number[][] = [[14], [9, 12], [4], [8], [6, 12], [4, 9], [1, 2]];
/** 1-based night muhurtas that are Durmuhurtam (only Tuesday has one). */
export const DURMUHURTA_NIGHT: number[][] = [[], [], [7], [], [], [], []];

export function durmuhurtas(day: VedicDay): Period[] {
  const dayM = divide(day.sunrise, day.sunset, 15);
  const nightM = divide(day.sunset, day.nextSunrise, 15);
  const list = [...DURMUHURTA_DAY[day.vara].map((n) => dayM[n - 1]), ...DURMUHURTA_NIGHT[day.vara].map((n) => nightM[n - 1])];
  // merge adjacent muhurtas (Saturday's 1st and 2nd) into one period
  const merged: Period[] = [];
  for (const p of list) {
    const last = merged[merged.length - 1];
    if (last && last.end.getTime() === p.start.getTime()) last.end = p.end;
    else merged.push({ ...p });
  }
  return merged;
}

/** Ghati (of 60) into each nakshatra at which Varjyam starts; index 0 = Ashwini. */
export const VARJYAM_GHATI = [
  50, 24, 30, 40, 14, 11, 30, 20, 32, 30, 20, 18, 22, 20,
  14, 14, 10, 14, 20, 24, 20, 10, 10, 18, 16, 24, 30,
];
/** Ghati (of 60) into each nakshatra at which Amrit Kaal starts; index 0 = Ashwini. */
export const AMRIT_GHATI = [
  42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44,
  38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54,
];
const WINDOW_GHATI = 4;

function nakshatraWindows(spans: Span[], table: number[], from: Date, to: Date): (Period & { nakshatra: string })[] {
  const out: (Period & { nakshatra: string })[] = [];
  for (const s of spans) {
    if (!s.start || !s.end) continue;
    const len = s.end.getTime() - s.start.getTime();
    const start = s.start.getTime() + (table[s.number - 1] / 60) * len;
    const end = start + (WINDOW_GHATI / 60) * len;
    if (end > from.getTime() && start < to.getTime()) out.push({ start: new Date(start), end: new Date(end), nakshatra: s.key });
  }
  return out;
}

/** Varjyam windows overlapping [from, to) for the given nakshatra spans. */
export const varjyam = (spans: Span[], from: Date, to: Date) => nakshatraWindows(spans, VARJYAM_GHATI, from, to);
/** Amrit Kaal windows overlapping [from, to) for the given nakshatra spans. */
export const amritKaal = (spans: Span[], from: Date, to: Date) => nakshatraWindows(spans, AMRIT_GHATI, from, to);
