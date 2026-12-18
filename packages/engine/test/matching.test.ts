import { describe, expect, it } from 'vitest';
import { NAKSHATRAS, YONIS } from '@astro/data';
import {
  ashtakoot,
  GANA_POINTS,
  maitriPoints,
  NAKSHATRA_GANA,
  NAKSHATRA_NADI,
  NAKSHATRA_YONI,
  vashyaOf,
  VASHYA_POINTS,
  YONI_POINTS,
} from '../src';

const lonOf = (nakshatra: number, offset = 1) => ((nakshatra - 1) * 360) / 27 + offset;

describe('Ashtakoot tables', () => {
  it('maxima add to 36', () => {
    const r = ashtakoot({ moonLongitude: 0 }, { moonLongitude: 100 });
    expect(r.kootas.reduce((s, k) => s + k.max, 0)).toBe(36);
    expect(r.kootas.map((k) => k.koota)).toEqual(['Varna', 'Vashya', 'Tara', 'Yoni', 'GrahaMaitri', 'Gana', 'Bhakoot', 'Nadi']);
  });
  it('nakshatra tables have 27 entries and every yoni is used (Mongoose only by Uttara Ashadha; its pair Abhijit is not counted)', () => {
    for (const t of [NAKSHATRA_YONI, NAKSHATRA_GANA, NAKSHATRA_NADI]) expect(t).toHaveLength(NAKSHATRAS.length);
    for (let y = 0; y < YONIS.length; y++) expect(NAKSHATRA_YONI.filter((v) => v === y).length).toBe(YONIS[y] === 'Mongoose' ? 1 : 2);
    for (let g = 0; g < 3; g++) expect(NAKSHATRA_GANA.filter((v) => v === g)).toHaveLength(9);
    for (let n = 0; n < 3; n++) expect(NAKSHATRA_NADI.filter((v) => v === n)).toHaveLength(9);
  });
  it('yoni table is symmetric, 4 on the diagonal, 0 for sworn enemies', () => {
    for (let i = 0; i < 14; i++) {
      expect(YONI_POINTS[i][i]).toBe(4);
      for (let j = 0; j < 14; j++) expect(YONI_POINTS[i][j]).toBe(YONI_POINTS[j][i]);
    }
    const idx = (y: string) => YONIS.indexOf(y as (typeof YONIS)[number]);
    const enemies = [['Horse', 'Buffalo'], ['Elephant', 'Lion'], ['Sheep', 'Monkey'], ['Serpent', 'Mongoose'], ['Dog', 'Deer'], ['Cat', 'Rat'], ['Cow', 'Tiger']];
    for (const [a, b] of enemies) expect(YONI_POINTS[idx(a)][idx(b)]).toBe(0);
  });
  it('vashya table is symmetric with 2 on the diagonal', () => {
    for (let i = 0; i < 5; i++) {
      expect(VASHYA_POINTS[i][i]).toBe(2);
      for (let j = 0; j < 5; j++) expect(VASHYA_POINTS[i][j]).toBe(VASHYA_POINTS[j][i]);
    }
    expect(vashyaOf(245)).toBe(1); // Dhanu 5° — Manava
    expect(vashyaOf(260)).toBe(0); // Dhanu 20° — Chatushpada
    expect(vashyaOf(290)).toBe(2); // Makara 20° — Jalachara
  });
  it('gana: same gana scores 6', () => {
    for (let i = 0; i < 3; i++) expect(GANA_POINTS[i][i]).toBe(6);
  });
  it('graha maitri', () => {
    expect(maitriPoints('Sun', 'Sun')).toBe(5);
    expect(maitriPoints('Sun', 'Moon')).toBe(5); // mutual friends
    expect(maitriPoints('Mars', 'Venus')).toBe(3); // mutual neutral
    expect(maitriPoints('Sun', 'Saturn')).toBe(0); // mutual enemies
    expect(maitriPoints('Moon', 'Mercury')).toBe(1); // friend + enemy
    expect(maitriPoints('Sun', 'Mercury')).toBe(4); // neutral + friend
  });
});

describe('ashtakoot()', () => {
  it('hand-computed: groom Ashwini (Mesha), bride Rohini (Vrishabha) = 24.5', () => {
    const r = ashtakoot({ moonLongitude: lonOf(1, 5) }, { moonLongitude: lonOf(4, 5) });
    expect(Object.fromEntries(r.kootas.map((k) => [k.koota, k.points]))).toEqual({
      Varna: 1, Vashya: 2, Tara: 1.5, Yoni: 3, GrahaMaitri: 3, Gana: 6, Bhakoot: 0, Nadi: 8,
    });
    expect(r.total).toBe(24.5);
    expect(r.bhakootDosha).toBe(true);
    expect(r.nadiDosha).toBe(false);
  });
  it('same nakshatra means Nadi dosha', () => {
    const r = ashtakoot({ moonLongitude: lonOf(10) }, { moonLongitude: lonOf(10, 3) });
    expect(r.nadiDosha).toBe(true);
    expect(r.kootas.find((k) => k.koota === 'Nadi')!.points).toBe(0);
  });
  it('totals stay within 0..36 for every nakshatra pair', () => {
    for (let a = 1; a <= 27; a++)
      for (let b = 1; b <= 27; b++) {
        const t = ashtakoot({ moonLongitude: lonOf(a, 6) }, { moonLongitude: lonOf(b, 6) }).total;
        expect(t).toBeGreaterThanOrEqual(0);
        expect(t).toBeLessThanOrEqual(36);
      }
  });
});
