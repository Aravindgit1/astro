/** Kundli / birth chart (§6.11): Lagna, whole-sign houses, D1 and D9. */
import { GRAHAS, NAKSHATRAS, RASHIS, type Graha } from '@astro/data';
import { e_tilt, MakeTime, SiderealTime } from '../vendor/astronomy';
import { ayanamsa, type AyanamsaId } from './ayanamsa';
import { DEG, nakshatraOf, navamsaOf, norm360, padaOf, rashiOf } from './angles';
import { isRetrograde, siderealLongitude } from './positions';
import { zonedToUtc, type LocalDateTime, type Place } from './time';

/**
 * Tropical ascendant in degrees.
 * @param lstDeg local sidereal time θ in degrees
 * @param oblDeg obliquity ε in degrees
 * @param latDeg geographic latitude φ in degrees
 */
export function ascendant(lstDeg: number, oblDeg: number, latDeg: number): number {
  const t = lstDeg * DEG;
  const e = oblDeg * DEG;
  const f = latDeg * DEG;
  const asc = Math.atan2(Math.cos(t), -(Math.sin(t) * Math.cos(e) + Math.tan(f) * Math.sin(e)));
  return norm360(asc / DEG);
}

export const meanObliquity = (T: number) => 23.439291 - 0.0130042 * T;

export interface ChartPoint {
  /** Sidereal longitude, degrees. */
  longitude: number;
  /** Rashi number 1–12 (1 = Mesha). */
  sign: number;
  signKey: string;
  degreeInSign: number;
  nakshatra: number;
  nakshatraKey: string;
  pada: number;
  /** Whole-sign house 1–12 from Lagna. */
  house: number;
  /** D9 sign 1–12. */
  navamsaSign: number;
}

export interface PlanetPoint extends ChartPoint {
  graha: Graha;
  retrograde: boolean;
}

export interface Kundli {
  utc: Date;
  ayanamsa: number;
  lagna: ChartPoint;
  planets: PlanetPoint[];
  /** Sign number (1–12) of each house; houses[0] = house 1. */
  houses: number[];
}

export interface BirthDetails {
  local: LocalDateTime;
  place: Place;
}

function point(lon: number, lagnaSign: number): ChartPoint {
  const r = rashiOf(lon);
  const n = nakshatraOf(lon);
  return {
    longitude: lon,
    sign: r + 1,
    signKey: RASHIS[r],
    degreeInSign: lon - r * 30,
    nakshatra: n,
    nakshatraKey: NAKSHATRAS[n - 1],
    pada: padaOf(lon),
    house: ((r - lagnaSign + 12) % 12) + 1,
    navamsaSign: navamsaOf(lon) + 1,
  };
}

/** Sidereal Lagna for a UTC instant and place. */
export function lagnaLongitude(utc: Date, place: Place, id: AyanamsaId = 'lahiri'): number {
  // apparent sidereal time + true obliquity: ascendant referred to the true equinox of date
  const lst = norm360(SiderealTime(utc) * 15 + place.longitude);
  return norm360(ascendant(lst, e_tilt(MakeTime(utc)).tobl, place.latitude) - ayanamsa(utc, id));
}

export function kundli(birth: BirthDetails, opts: { ayanamsa?: AyanamsaId } = {}): Kundli {
  const id = opts.ayanamsa ?? 'lahiri';
  const utc = zonedToUtc(birth.local, birth.place.timezone);
  const lagnaLon = lagnaLongitude(utc, birth.place, id);
  const lagnaSign = rashiOf(lagnaLon);
  const planets: PlanetPoint[] = GRAHAS.map((graha) => ({
    graha,
    retrograde: isRetrograde(graha, utc),
    ...point(siderealLongitude(graha, utc, id), lagnaSign),
  }));
  return {
    utc,
    ayanamsa: ayanamsa(utc, id),
    lagna: point(lagnaLon, lagnaSign),
    planets,
    houses: Array.from({ length: 12 }, (_, i) => ((lagnaSign + i) % 12) + 1),
  };
}
