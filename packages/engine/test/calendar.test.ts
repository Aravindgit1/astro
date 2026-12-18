import { describe, expect, it } from 'vitest';
import {
  amantaMonth, ayanaOf, durmuhurtas, kollamYear, lunarMonth, rituOf, samvat, solarMonth, varjyam,
  type Span, type VedicDay,
} from '../src';

const delhi = { latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata' };
const chennai = { latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata' };
const kochi = { latitude: 9.9312, longitude: 76.2673, timezone: 'Asia/Kolkata' };
const ist = (s: string) => new Date(s + '+05:30');

describe('lunar month', () => {
  it('6 Dec 2026 (Krishna paksha after Diwali): Amanta Kartika, Purnimanta Margashirsha', () => {
    const t = ist('2026-12-06T07:00');
    expect(amantaMonth(t)).toMatchObject({ key: 'Kartika', adhika: false });
    expect(lunarMonth(t, 'purnimanta')).toMatchObject({ key: 'Margashirsha', adhika: false });
  });
  it('Adhika Shravana 2023 and the Nija Shravana after it', () => {
    expect(amantaMonth(ist('2023-07-25T07:00'))).toMatchObject({ key: 'Shravana', adhika: true });
    expect(amantaMonth(ist('2023-08-25T07:00'))).toMatchObject({ key: 'Shravana', adhika: false });
  });
  it('Adhika Jyeshtha 2026', () => {
    expect(amantaMonth(ist('2026-06-01T07:00'))).toMatchObject({ key: 'Jyeshtha', adhika: true });
    expect(lunarMonth(ist('2026-06-10T07:00'), 'purnimanta')).toMatchObject({ key: 'Jyeshtha', adhika: true });
  });
  it('month boundaries are new moons ~29.5 days apart', () => {
    const m = amantaMonth(ist('2026-12-06T07:00'));
    const days = (m.end.getTime() - m.start.getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(29.2);
    expect(days).toBeLessThan(29.9);
  });
});

describe('samvat, ritu, ayana', () => {
  it('Vikram 2083 / Shaka 1948 in Dec 2026; still 2082 in Phalguna (Mar 2026)', () => {
    const t = ist('2026-12-06T07:00');
    expect(samvat(t, amantaMonth(t).index, 'Asia/Kolkata')).toEqual({ vikram: 2083, shaka: 1948 });
    const m = ist('2026-03-10T07:00');
    expect(amantaMonth(m).key).toBe('Phalguna');
    expect(samvat(m, amantaMonth(m).index, 'Asia/Kolkata').vikram).toBe(2082);
  });
  it('ritu and ayana', () => {
    expect(rituOf(7)).toBe('Sharad'); // Kartika
    expect(rituOf(0)).toBe('Vasanta');
    expect(ayanaOf(ist('2026-12-06T07:00'))).toBe('Dakshinayana');
    expect(ayanaOf(ist('2026-01-20T07:00'))).toBe('Uttarayana');
  });
});

describe('solar months', () => {
  it('Tamil: Thai 1 = 14 Jan 2026, Chithirai 1 = 14 Apr 2026', () => {
    expect(solarMonth({ year: 2026, month: 1, day: 14 }, chennai, 'tamil')).toMatchObject({ signKey: 'Makara', day: 1 });
    expect(solarMonth({ year: 2026, month: 1, day: 13 }, chennai, 'tamil')).toMatchObject({ signKey: 'Dhanu' });
    expect(solarMonth({ year: 2026, month: 4, day: 14 }, chennai, 'tamil')).toMatchObject({ signKey: 'Mesha', day: 1 });
    expect(solarMonth({ year: 2026, month: 5, day: 1 }, chennai, 'tamil')).toMatchObject({ signKey: 'Mesha', day: 18 });
  });
  it('Malayalam: Kollam year 1202 in Dec 2026, 1201 in Jul 2026', () => {
    const d = { year: 2026, month: 12, day: 6 };
    const s = solarMonth(d, kochi, 'malayalam');
    expect(s.signKey).toBe('Vrishchika');
    expect(kollamYear(d, s)).toBe(1202);
    const j = { year: 2026, month: 7, day: 1 };
    expect(kollamYear(j, solarMonth(j, kochi, 'malayalam'))).toBe(1201);
  });
});

describe('durmuhurtam and varjyam', () => {
  const at = (h: number, m = 0) => new Date(Date.UTC(2026, 0, 4, h, m));
  const day = (vara: number): VedicDay => ({
    date: { year: 2026, month: 1, day: 4 }, vara, sunrise: at(6), sunset: at(18),
    nextSunrise: new Date(at(6).getTime() + 86_400_000), prevSunset: new Date(at(18).getTime() - 86_400_000),
  });
  const hm = (d: Date) => d.toISOString().slice(11, 16);
  it('Sunday: 14th day muhurta (16:24–17:12 for a 06–18 day)', () => {
    expect(durmuhurtas(day(0)).map((p) => [hm(p.start), hm(p.end)])).toEqual([['16:24', '17:12']]);
  });
  it('Tuesday has one day and one night period; Saturday merges 1st+2nd', () => {
    expect(durmuhurtas(day(2)).map((p) => [hm(p.start), hm(p.end)])).toEqual([['08:24', '09:12'], ['22:48', '23:36']]);
    expect(durmuhurtas(day(6)).map((p) => [hm(p.start), hm(p.end)])).toEqual([['06:00', '07:36']]);
  });
  it('varjyam is 4/60 of the nakshatra, starting at its table ghati', () => {
    const span: Span = { number: 1, key: 'Ashwini', start: at(0), end: at(0) && new Date(at(0).getTime() + 60 * 3_600_000) };
    const [v] = varjyam([span], at(0), new Date(at(0).getTime() + 3 * 86_400_000));
    expect((v.start.getTime() - at(0).getTime()) / 3_600_000).toBeCloseTo(50, 5); // 50 ghati of a 60 h nakshatra
    expect((v.end.getTime() - v.start.getTime()) / 3_600_000).toBeCloseTo(4, 5);
  });
});
