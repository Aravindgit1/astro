/**
 * Kundli matching — Ashtakoot Guna Milan (36 points).
 *
 * Inputs are the sidereal Moon longitudes of groom and bride. Tables follow the
 * common North-Indian convention. Every koota reports both sides' attributes so
 * the UI can explain the score, not just print it.
 *
 * NOTE: Vashya, Yoni and Gana tables vary slightly between sources. These must be
 * cross-checked against two independent references before release (see README).
 */
import { GANAS, NADIS, RASHIS, VARNAS, VASHYAS, YONIS, type KootaName } from '@astro/data';
import { NAKSHATRA_SPAN, norm360, rashiOf } from './angles';

type Lord = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn';

/** Rashi lord, index 0 = Mesha. */
export const RASHI_LORDS: Lord[] = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
];

/** Varna index (0 = Brahmin) per rashi: water = Brahmin, fire = Kshatriya, earth = Vaishya, air = Shudra. */
export const RASHI_VARNA = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0];

/** Vashya index for a sidereal longitude. Dhanu and Makara are split at 15°. */
export function vashyaOf(lon: number): number {
  const r = rashiOf(lon);
  const second = norm360(lon) - r * 30 >= 15;
  // Chatushpada 0, Manava 1, Jalachara 2, Vanachara 3, Keeta 4
  const bySign = [0, 0, 1, 2, 3, 1, 1, 4, second ? 0 : 1, second ? 2 : 0, 1, 2];
  return bySign[r];
}

/** Vashya points, row = groom, column = bride. */
export const VASHYA_POINTS = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

/** Yoni index (see YONIS) per nakshatra, index 0 = Ashwini. */
export const NAKSHATRA_YONI = [
  0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9,
  8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1,
];

/** Yoni points (symmetric). Order: Horse, Elephant, Sheep, Serpent, Dog, Cat, Rat, Cow, Buffalo, Tiger, Deer, Monkey, Mongoose, Lion. */
export const YONI_POINTS = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

/** Gana index (0 Deva, 1 Manushya, 2 Rakshasa) per nakshatra. */
export const NAKSHATRA_GANA = [
  0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2,
  0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0,
];

/** Gana points, row = groom, column = bride. */
export const GANA_POINTS = [
  [6, 6, 1],
  [5, 6, 0],
  [1, 0, 6],
];

/** Nadi index (0 Adi, 1 Madhya, 2 Antya) per nakshatra: zig-zag 0,1,2,2,1,0,… */
export const NAKSHATRA_NADI = Array.from({ length: 27 }, (_, i) => [0, 1, 2, 2, 1, 0][i % 6]);

/** Natural friendship: 1 friend, 0 neutral, -1 enemy. NATURAL[a][b] = how a regards b. */
const NATURAL: Record<Lord, Partial<Record<Lord, 1 | -1>>> = {
  Sun: { Moon: 1, Mars: 1, Jupiter: 1, Venus: -1, Saturn: -1 },
  Moon: { Sun: 1, Mercury: 1 },
  Mars: { Sun: 1, Moon: 1, Jupiter: 1, Mercury: -1 },
  Mercury: { Sun: 1, Venus: 1, Moon: -1 },
  Jupiter: { Sun: 1, Moon: 1, Mars: 1, Mercury: -1, Venus: -1 },
  Venus: { Mercury: 1, Saturn: 1, Sun: -1, Moon: -1 },
  Saturn: { Mercury: 1, Venus: 1, Sun: -1, Moon: -1, Mars: -1 },
};

export function relation(a: Lord, b: Lord): 1 | 0 | -1 {
  return a === b ? 1 : (NATURAL[a][b] ?? 0);
}

/** Graha Maitri points for two rashi lords. */
export function maitriPoints(a: Lord, b: Lord): number {
  if (a === b) return 5;
  const r = [relation(a, b), relation(b, a)].sort().join(',');
  const table: Record<string, number> = { '1,1': 5, '0,1': 4, '0,0': 3, '-1,1': 1, '-1,0': 0.5, '-1,-1': 0 };
  return table[r];
}

/** Tara points for one direction: count from `from` nakshatra to `to` (1-based). */
function taraOk(from: number, to: number): boolean {
  const n = ((to - from + 27) % 27) + 1;
  return ![3, 5, 7].includes(n % 9 === 0 ? 9 : n % 9);
}

export interface KootaResult {
  koota: KootaName;
  points: number;
  max: number;
  /** Attribute keys of groom and bride for this koota (e.g. 'Deva', 'Horse'). */
  groom: string;
  bride: string;
}

export interface MatchResult {
  kootas: KootaResult[];
  total: number;
  max: 36;
  /** Same Nadi — traditionally the most serious dosha. */
  nadiDosha: boolean;
  /** Rashis 2/12, 5/9 or 6/8 apart. */
  bhakootDosha: boolean;
}

export interface MoonInput {
  /** Sidereal Moon longitude, degrees. */
  moonLongitude: number;
}

export function ashtakoot(groom: MoonInput, bride: MoonInput): MatchResult {
  const gl = norm360(groom.moonLongitude);
  const bl = norm360(bride.moonLongitude);
  const gr = rashiOf(gl);
  const br = rashiOf(bl);
  const gn = Math.floor(gl / NAKSHATRA_SPAN); // 0-based
  const bn = Math.floor(bl / NAKSHATRA_SPAN);

  const kootas: KootaResult[] = [];

  // 1. Varna — groom's varna equal or higher than bride's.
  const gv = RASHI_VARNA[gr];
  const bv = RASHI_VARNA[br];
  kootas.push({ koota: 'Varna', max: 1, points: gv <= bv ? 1 : 0, groom: VARNAS[gv], bride: VARNAS[bv] });

  // 2. Vashya
  const gva = vashyaOf(gl);
  const bva = vashyaOf(bl);
  kootas.push({ koota: 'Vashya', max: 2, points: VASHYA_POINTS[gva][bva], groom: VASHYAS[gva], bride: VASHYAS[bva] });

  // 3. Tara — 1.5 for each direction that avoids the 3rd, 5th and 7th tara.
  const tara = (taraOk(bn, gn) ? 1.5 : 0) + (taraOk(gn, bn) ? 1.5 : 0);
  const taraNum = (from: number, to: number) => String(((((to - from + 27) % 27) % 9) + 1));
  kootas.push({ koota: 'Tara', max: 3, points: tara, groom: taraNum(bn, gn), bride: taraNum(gn, bn) });

  // 4. Yoni
  const gy = NAKSHATRA_YONI[gn];
  const by = NAKSHATRA_YONI[bn];
  kootas.push({ koota: 'Yoni', max: 4, points: YONI_POINTS[gy][by], groom: YONIS[gy], bride: YONIS[by] });

  // 5. Graha Maitri
  const glord = RASHI_LORDS[gr];
  const blord = RASHI_LORDS[br];
  kootas.push({ koota: 'GrahaMaitri', max: 5, points: maitriPoints(glord, blord), groom: glord, bride: blord });

  // 6. Gana
  const gg = NAKSHATRA_GANA[gn];
  const bg = NAKSHATRA_GANA[bn];
  kootas.push({ koota: 'Gana', max: 6, points: GANA_POINTS[gg][bg], groom: GANAS[gg], bride: GANAS[bg] });

  // 7. Bhakoot — distance between moon signs.
  const dist = ((gr - br + 12) % 12) + 1;
  const bhakootDosha = [2, 12, 5, 9, 6, 8].includes(dist);
  kootas.push({ koota: 'Bhakoot', max: 7, points: bhakootDosha ? 0 : 7, groom: RASHIS[gr], bride: RASHIS[br] });

  // 8. Nadi
  const gnd = NAKSHATRA_NADI[gn];
  const bnd = NAKSHATRA_NADI[bn];
  const nadiDosha = gnd === bnd;
  kootas.push({ koota: 'Nadi', max: 8, points: nadiDosha ? 0 : 8, groom: NADIS[gnd], bride: NADIS[bnd] });

  return { kootas, total: kootas.reduce((s, k) => s + k.points, 0), max: 36, nadiDosha, bhakootDosha };
}
