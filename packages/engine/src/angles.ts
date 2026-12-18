/** Normalise an angle to [0, 360). */
export function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export const DEG = Math.PI / 180;

/** Width of one nakshatra (13°20′). */
export const NAKSHATRA_SPAN = 360 / 27;
/** Width of one pada (3°20′). */
export const PADA_SPAN = 360 / 108;

/** Nakshatra 1–27 for a sidereal longitude. */
export const nakshatraOf = (lon: number): number => Math.floor(norm360(lon) / NAKSHATRA_SPAN) + 1;
/** Pada 1–4 for a sidereal longitude. */
export const padaOf = (lon: number): number => Math.floor((norm360(lon) % NAKSHATRA_SPAN) / PADA_SPAN) + 1;
/** Rashi 0–11 (0 = Mesha) for a sidereal longitude. */
export const rashiOf = (lon: number): number => Math.floor(norm360(lon) / 30);
/** Navamsa (D9) sign 0–11 for a sidereal longitude. */
export const navamsaOf = (lon: number): number => Math.floor(norm360(lon) / (30 / 9)) % 12;
