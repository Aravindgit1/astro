/**
 * Panchang elements with start/end times (§6.5).
 *
 * The values shown for a day are those at sunrise, plus every element that starts
 * before the next sunrise. Each element is returned as a list of spans covering
 * sunrise → next sunrise.
 */
import { FIXED_KARANAS, MOVABLE_KARANAS, NAKSHATRAS, RASHIS, TITHIS, VARAS, YOGAS } from '@astro/data';
import { ayanamsa, type AyanamsaId } from './ayanamsa';
import { NAKSHATRA_SPAN, norm360, padaOf } from './angles';
import { moonTropical, sunTropical } from './positions';
import { findCrossing } from './search';
import { moonEventBetween, moonriseOn, moonsetOn, vedicDay, type VedicDay } from './sun';
import { addDays, HOUR_MS, localMidnight, type CivilDate, type Place } from './time';

export interface Span {
  /** 1-based number of the element (tithi 1–30, nakshatra 1–27, yoga 1–27, karana 1–60, rashi 1–12). */
  number: number;
  /** Stable English key (see packages/data/names.ts). */
  key: string;
  /** When this element began (may be before sunrise). */
  start: Date | null;
  /** When it ends (may be after the next sunrise). */
  end: Date | null;
}

export interface TithiSpan extends Span {
  paksha: 'Shukla' | 'Krishna';
  /** Starts and ends between two sunrises (skipped tithi). */
  kshaya: boolean;
}

export interface Panchang {
  date: CivilDate;
  /** Null only at polar latitudes; then elements are anchored to local midnight. */
  day: VedicDay | null;
  sunrise: Date | null;
  sunset: Date | null;
  moonrise: Date | null;
  moonset: Date | null;
  vara: { number: number; key: string };
  tithis: TithiSpan[];
  /** The tithi at sunrise was also the tithi at the previous sunrise (repeated tithi). */
  vriddhiTithi: boolean;
  nakshatras: (Span & { padaAtStart: number })[];
  yogas: Span[];
  karanas: Span[];
  /** Moon sign (sidereal). */
  moonSigns: Span[];
  /** Sun sign (sidereal) at sunrise. */
  sunSign: { number: number; key: string };
}

/** Karana key for k = floor(elongation / 6), k in 0..59 (§6.5). */
export function karanaKey(k: number): string {
  if (k === 0) return FIXED_KARANAS[0];
  if (k === 57) return FIXED_KARANAS[1];
  if (k === 58) return FIXED_KARANAS[2];
  if (k === 59) return FIXED_KARANAS[3];
  return MOVABLE_KARANAS[(k - 1) % 7];
}

export const elongation = (t: Date) => norm360(moonTropical(t) - sunTropical(t));
export const tithiAt = (t: Date) => Math.floor(elongation(t) / 12) + 1;

interface ElementDef {
  angle: (t: Date) => number;
  segment: number;
  /** Longest possible span, used to bound searches. */
  maxHours: number;
}

/**
 * Split [from, to) into spans of an element whose angle increases through
 * equal segments. Returns 0-based segment indices.
 */
export function elementSpans(def: ElementDef, from: Date, to: Date) {
  const { angle, segment, maxHours } = def;
  const count = Math.round(360 / segment);
  const out: { index: number; start: Date | null; end: Date | null }[] = [];
  let index = Math.floor(angle(from) / segment) % count;
  const lookback = new Date(from.getTime() - maxHours * HOUR_MS);
  let start = findCrossing(angle, index * segment, lookback, maxHours);
  let cursor = from;
  for (;;) {
    const end = findCrossing(angle, ((index + 1) % count) * segment, cursor, maxHours);
    out.push({ index, start, end });
    if (!end || end >= to) break;
    index = (index + 1) % count;
    start = end;
    cursor = end;
  }
  return out;
}

export interface PanchangOptions {
  ayanamsa?: AyanamsaId;
}

export function panchang(date: CivilDate, place: Place, opts: PanchangOptions = {}): Panchang {
  const ay = opts.ayanamsa ?? 'lahiri';
  const day = vedicDay(date, place);
  const from = day?.sunrise ?? localMidnight(date, place.timezone);
  const to = day?.nextSunrise ?? localMidnight(addDays(date, 1), place.timezone);

  const moonSid = (t: Date) => norm360(moonTropical(t) - ayanamsa(t, ay));
  const sunSid = (t: Date) => norm360(sunTropical(t) - ayanamsa(t, ay));
  const yogaAngle = (t: Date) => norm360(moonSid(t) + sunSid(t));

  const tithis: TithiSpan[] = elementSpans({ angle: elongation, segment: 12, maxHours: 30 }, from, to).map((s) => ({
    number: s.index + 1,
    key: TITHIS[s.index],
    start: s.start,
    end: s.end,
    paksha: s.index < 15 ? 'Shukla' : 'Krishna',
    kshaya: !!(s.start && s.end && s.start > from && s.end < to),
  }));

  let vriddhiTithi = false;
  if (day) {
    const prev = vedicDay(addDays(date, -1), place);
    if (prev) vriddhiTithi = tithiAt(prev.sunrise) === tithiAt(day.sunrise);
  }

  const nakshatras = elementSpans({ angle: moonSid, segment: NAKSHATRA_SPAN, maxHours: 30 }, from, to).map((s) => ({
    number: s.index + 1,
    key: NAKSHATRAS[s.index],
    start: s.start,
    end: s.end,
    padaAtStart: padaOf(moonSid(s.start && s.start > from ? s.start : from)),
  }));

  const yogas = elementSpans({ angle: yogaAngle, segment: NAKSHATRA_SPAN, maxHours: 30 }, from, to).map((s) => ({
    number: s.index + 1,
    key: YOGAS[s.index],
    start: s.start,
    end: s.end,
  }));

  const karanas = elementSpans({ angle: elongation, segment: 6, maxHours: 16 }, from, to).map((s) => ({
    number: s.index + 1,
    key: karanaKey(s.index),
    start: s.start,
    end: s.end,
  }));

  const moonSigns = elementSpans({ angle: moonSid, segment: 30, maxHours: 64 }, from, to).map((s) => ({
    number: s.index + 1,
    key: RASHIS[s.index],
    start: s.start,
    end: s.end,
  }));

  const sunSignIndex = Math.floor(sunSid(from) / 30);
  const vara = day?.vara ?? new Date(Date.UTC(date.year, date.month - 1, date.day, 12)).getUTCDay();

  return {
    date,
    day,
    sunrise: day?.sunrise ?? null,
    sunset: day?.sunset ?? null,
    // Like Drik Panchang: Moon events within the Vedic day (sunrise to next sunrise),
    // or the civil day where there is no sunrise (polar latitudes).
    moonrise: day ? moonEventBetween(+1, day.sunrise, day.nextSunrise, place) : moonriseOn(date, place),
    moonset: day ? moonEventBetween(-1, day.sunrise, day.nextSunrise, place) : moonsetOn(date, place),
    vara: { number: vara, key: VARAS[vara] },
    tithis,
    vriddhiTithi,
    nakshatras,
    yogas,
    karanas,
    moonSigns,
    sunSign: { number: sunSignIndex + 1, key: RASHIS[sunSignIndex] },
  };
}
