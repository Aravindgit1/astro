/** Manglik (Kuja) dosha (§6.13). Always reported with its reason. */
import type { Kundli } from './kundli';

export const DEFAULT_MANGLIK_HOUSES = [1, 2, 4, 7, 8, 12];

export type ManglikReference = 'lagna' | 'moon' | 'venus';

export interface ManglikCheck {
  from: ManglikReference;
  /** House of Mars counted from the reference sign (whole-sign). */
  marsHouse: number;
  manglik: boolean;
}

export interface ManglikResult {
  /** True if Mars is in a listed house from Lagna (the primary check). */
  manglik: boolean;
  checks: ManglikCheck[];
  houses: number[];
}

export function manglik(k: Kundli, houses: number[] = DEFAULT_MANGLIK_HOUSES): ManglikResult {
  const sign = (g: string) => k.planets.find((p) => p.graha === g)!.sign;
  const mars = sign('Mars');
  const refs: [ManglikReference, number][] = [
    ['lagna', k.lagna.sign],
    ['moon', sign('Moon')],
    ['venus', sign('Venus')],
  ];
  const checks = refs.map(([from, ref]) => {
    const marsHouse = ((mars - ref + 12) % 12) + 1;
    return { from, marsHouse, manglik: houses.includes(marsHouse) };
  });
  return { manglik: checks[0].manglik, checks, houses };
}
