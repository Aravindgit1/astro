/**
 * Ayanamsa (§6.2). Lahiri / Chitrapaksha is the default.
 *
 * Official Lahiri definition: 23° 15′ 00.658″ on 1956-03-21 00:00 TT (JD 2435553.5),
 * carried forward/back with IAU 2006 general precession in longitude.
 */
import { e_tilt, MakeTime } from '../vendor/astronomy';

export type AyanamsaId = 'lahiri';

/** General precession in longitude, arcseconds (IAU 2006). T = Julian centuries TT from J2000. */
const pA = (T: number) => 5028.796195 * T + 1.1054348 * T * T;
const T0 = (2435553.5 - 2451545.0) / 36525;
const LAHIRI_EPOCH_DEG = 23 + 15 / 60 + 0.658 / 3600; // 23.250182778

/** Lahiri ayanamsa in degrees for T Julian centuries (TT) from J2000. */
export const lahiri = (T: number): number => LAHIRI_EPOCH_DEG + (pA(T) - pA(T0)) / 3600;

/** Julian centuries (TT) since J2000 for a UTC instant. */
export function centuriesTT(date: Date): number {
  return MakeTime(date).tt / 36525;
}

/** Nutation in longitude Δψ, degrees. */
export function nutationLongitude(date: Date): number {
  return e_tilt(MakeTime(date)).dpsi / 3600;
}

/**
 * True ayanamsa: mean Lahiri + nutation in longitude, as published in the Indian
 * Astronomical Ephemeris (and Swiss Ephemeris' default). Planet longitudes are
 * apparent (they include nutation), so subtracting the true ayanamsa cancels it;
 * using the mean value would leave up to ±17″ of error in every sidereal position.
 */
export function ayanamsa(date: Date, id: AyanamsaId = 'lahiri'): number {
  switch (id) {
    case 'lahiri':
      return lahiri(centuriesTT(date)) + nutationLongitude(date);
  }
}
