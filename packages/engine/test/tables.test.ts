import { describe, expect, it } from 'vitest';
import {
  ascendant,
  choghadiya,
  daySlot,
  DASHA_LORDS,
  DASHA_YEARS,
  horaLord,
  kaal,
  karanaKey,
  muhurtas,
  nakshatraOf,
  navamsaOf,
  nightSlot,
  padaOf,
  vimshottari,
  type VedicDay,
} from '../src';
import { CHOGHADIYAS } from '@astro/data';

const at = (h: number, m = 0) => new Date(Date.UTC(2026, 0, 4, h, m)); // 4 Jan 2026 is a Sunday
const syntheticDay = (vara: number): VedicDay => ({
  date: { year: 2026, month: 1, day: 4 },
  vara,
  sunrise: at(6),
  sunset: at(18),
  nextSunrise: new Date(at(6).getTime() + 86_400_000),
  prevSunset: new Date(at(18).getTime() - 86_400_000),
});
const hm = (d: Date) => d.toISOString().slice(11, 16);

describe('Choghadiya (§6.7)', () => {
  it('Sunday day and night sequences match the spec', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((i) => daySlot(0, i))).toEqual([
      'Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg',
    ]);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((i) => nightSlot(0, i))).toEqual([
      'Shubh', 'Amrit', 'Chal', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh',
    ]);
  });
  it('first day slot is the weekday lord', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((w) => daySlot(w, 0))).toEqual([...CHOGHADIYAS]);
  });
  it('first and last day slots are equal on every weekday', () => {
    for (let w = 0; w < 7; w++) expect(daySlot(w, 7)).toBe(daySlot(w, 0));
  });
  it('produces 16 contiguous slots', () => {
    const slots = choghadiya(syntheticDay(0));
    expect(slots).toHaveLength(16);
    for (let i = 1; i < 16; i++) expect(slots[i].start.getTime()).toBe(slots[i - 1].end.getTime());
    expect(hm(slots[0].end)).toBe('07:30');
    expect(slots[1].quality).toBe('neutral');
  });
});

describe('Rahu Kaal / Yamaganda / Gulika (§6.8)', () => {
  it('Sunday Rahu Kaal = 16:30–18:00 for a 06–18 day', () => {
    const k = kaal(syntheticDay(0));
    expect([hm(k.rahuKaal.start), hm(k.rahuKaal.end)]).toEqual(['16:30', '18:00']);
  });
  it('Monday Rahu Kaal = 07:30–09:00', () => {
    const k = kaal(syntheticDay(1));
    expect([hm(k.rahuKaal.start), hm(k.rahuKaal.end)]).toEqual(['07:30', '09:00']);
  });
  it('the three periods never overlap', () => {
    for (let w = 0; w < 7; w++) {
      const k = kaal(syntheticDay(w));
      const starts = new Set([k.rahuKaal, k.yamaganda, k.gulika].map((p) => p.start.getTime()));
      expect(starts.size).toBe(3);
    }
  });
});

describe('Muhurtas (§6.9)', () => {
  it('Abhijit is the 8th of 15 day muhurtas; Brahma is 96–48 min before a 12h-night sunrise', () => {
    const m = muhurtas(syntheticDay(0));
    expect([hm(m.abhijit.start), hm(m.abhijit.end)]).toEqual(['11:36', '12:24']);
    expect([hm(m.brahma.start), hm(m.brahma.end)]).toEqual(['04:24', '05:12']);
    expect(m.abhijit.notRecommended).toBe(false);
    expect(muhurtas(syntheticDay(3)).abhijit.notRecommended).toBe(true);
  });
});

describe('Hora (§6.10)', () => {
  it('first hora is the weekday lord', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((w) => horaLord(w, 0))).toEqual([
      'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn',
    ]);
  });
  it('the 25th hora continues into the next weekday lord', () => {
    for (let w = 0; w < 7; w++) expect(horaLord(w, 24)).toBe(horaLord((w + 1) % 7, 0));
  });
});

describe('Karana (§6.5)', () => {
  it('maps fixed and movable karanas', () => {
    expect(karanaKey(0)).toBe('Kimstughna');
    expect(karanaKey(1)).toBe('Bava');
    expect(karanaKey(7)).toBe('Vishti');
    expect(karanaKey(8)).toBe('Bava');
    expect(karanaKey(56)).toBe('Vishti');
    expect(karanaKey(57)).toBe('Shakuni');
    expect(karanaKey(58)).toBe('Chatushpada');
    expect(karanaKey(59)).toBe('Naga');
  });
  it('Vishti occurs 8 times a lunar month', () => {
    expect(Array.from({ length: 60 }, (_, k) => karanaKey(k)).filter((k) => k === 'Vishti')).toHaveLength(8);
  });
});

describe('Nakshatra, pada, navamsa (§6.5, §6.11)', () => {
  it('nakshatra and pada boundaries', () => {
    expect(nakshatraOf(0)).toBe(1);
    expect(nakshatraOf(13.34)).toBe(2);
    expect(nakshatraOf(359.99)).toBe(27);
    expect(padaOf(0)).toBe(1);
    expect(padaOf(3.34)).toBe(2);
    expect(padaOf(13.3)).toBe(4);
  });
  it('0° Taurus → Capricorn navamsa; 0° Aries → Aries; 3°20′ Aries → Taurus', () => {
    expect(navamsaOf(30)).toBe(9);
    expect(navamsaOf(0)).toBe(0);
    expect(navamsaOf(10 / 3 + 1e-9)).toBe(1);
  });
});

describe('Ascendant (§6.11)', () => {
  it('φ = 0, ε = 0, θ = 0 gives 90°', () => {
    expect(ascendant(0, 0, 0)).toBeCloseTo(90, 9);
  });
  it('at the equator with ε = 0 the ascendant is θ + 90°', () => {
    for (const t of [30, 90, 200, 310]) expect(ascendant(t, 0, 0)).toBeCloseTo((t + 90) % 360, 9);
  });
});

describe('Vimshottari (§6.12)', () => {
  it('order and total length', () => {
    expect(DASHA_LORDS).toEqual(['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']);
    expect(DASHA_YEARS.reduce((a, b) => a + b, 0)).toBe(120);
  });
  it('Moon at 0° Ashwini → full Ketu balance; mid-Rohini → half Moon balance', () => {
    const birth = new Date(Date.UTC(2000, 0, 1));
    expect(vimshottari(0, birth).birthLord).toBe('Ketu');
    expect(vimshottari(0, birth).balanceYears).toBeCloseTo(7, 9);
    const rohiniMid = 3 * (360 / 27) + 360 / 54;
    const v = vimshottari(rohiniMid, birth);
    expect(v.birthLord).toBe('Moon');
    expect(v.balanceYears).toBeCloseTo(5, 9);
    expect(v.mahadashas.map((m) => m.lord)).toEqual(['Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun']);
  });
  it('antardashas start with the MD lord and fill the MD exactly', () => {
    const v = vimshottari(100, new Date(Date.UTC(1990, 5, 15)));
    for (const md of v.mahadashas) {
      expect(md.antardashas[0].lord).toBe(md.lord);
      expect(md.antardashas[0].start.getTime()).toBe(md.start.getTime());
      expect(Math.abs(md.antardashas[8].end.getTime() - md.end.getTime())).toBeLessThan(2);
    }
  });
});
