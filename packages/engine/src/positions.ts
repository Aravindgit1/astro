/**
 * Geocentric planet positions (§6.3).
 *
 * Tropical longitudes are apparent, referred to the true ecliptic and equinox of date.
 * Sidereal = tropical − ayanamsa.
 */
import {
  Body,
  EclipticGeoMoon,
  GeoVector,
  RotateVector,
  Rotation_EQJ_ECT,
  SphereFromVector,
  SunPosition,
} from '../vendor/astronomy';
import type { Graha } from '@astro/data';
import { ayanamsa, centuriesTT, type AyanamsaId } from './ayanamsa';
import { norm360 } from './angles';
import { HOUR_MS } from './time';

const BODIES: Partial<Record<Graha, Body>> = {
  Mars: Body.Mars,
  Mercury: Body.Mercury,
  Jupiter: Body.Jupiter,
  Venus: Body.Venus,
  Saturn: Body.Saturn,
};

/** Mean lunar ascending node (Meeus), tropical degrees. */
export function meanNode(T: number): number {
  return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
}

export function sunTropical(date: Date): number {
  return norm360(SunPosition(date).elon);
}

export function moonTropical(date: Date): number {
  return norm360(EclipticGeoMoon(date).lon);
}

export function tropicalLongitude(graha: Graha, date: Date): number {
  switch (graha) {
    case 'Sun':
      return sunTropical(date);
    case 'Moon':
      return moonTropical(date);
    case 'Rahu':
      return meanNode(centuriesTT(date));
    case 'Ketu':
      return norm360(meanNode(centuriesTT(date)) + 180);
    default: {
      const body = BODIES[graha]!;
      const eqj = GeoVector(body, date, true);
      const ect = RotateVector(Rotation_EQJ_ECT(date), eqj);
      return norm360(SphereFromVector(ect).lon);
    }
  }
}

export function siderealLongitude(graha: Graha, date: Date, id: AyanamsaId = 'lahiri'): number {
  return norm360(tropicalLongitude(graha, date) - ayanamsa(date, id));
}

/** True if the planet's longitude is decreasing (§6.3). Nodes are always retrograde. */
export function isRetrograde(graha: Graha, date: Date): boolean {
  if (graha === 'Rahu' || graha === 'Ketu') return true;
  if (graha === 'Sun' || graha === 'Moon') return false;
  const a = tropicalLongitude(graha, date);
  const b = tropicalLongitude(graha, new Date(date.getTime() + HOUR_MS));
  const delta = ((b - a + 540) % 360) - 180;
  return delta < 0;
}
