import { describe, expect, it } from 'vitest';
import {
  birthTimeSensitivity, chandrabala, dayTraits, lagnaLongitude, navamsaOf, personalTraits, rashiOf, tarabala,
  zonedToUtc,
} from '../src';

const place = { latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };
const local = { year: 1990, month: 8, day: 15, hour: 10, minute: 30 };

describe('birth-time sensitivity', () => {
  const items = birthTimeSensitivity({ local, place });
  const t0 = zonedToUtc(local, place.timezone).getTime();

  it('returns five factors, each window containing the birth time', () => {
    expect(items.map((i) => i.factor)).toEqual(['lagna', 'navamsaLagna', 'moonSign', 'moonNakshatra', 'moonPada']);
    for (const i of items) {
      expect(i.from!.getTime()).toBeLessThanOrEqual(t0);
      expect(i.to!.getTime()).toBeGreaterThanOrEqual(t0);
    }
  });
  it('lagna window edges are real sign changes (to 2 s)', () => {
    const lagna = items[0];
    const sign = (ms: number) => rashiOf(lagnaLongitude(new Date(ms), place)) + 1;
    expect(sign(lagna.from!.getTime())).toBe(lagna.value);
    expect(sign(lagna.from!.getTime() - 2000)).not.toBe(lagna.value);
    expect(sign(lagna.to!.getTime())).toBe(lagna.value);
    expect(sign(lagna.to!.getTime() + 2000)).not.toBe(lagna.value);
  });
  it('navamsa window sits inside the lagna window and is shorter than ~20 min', () => {
    const [lagna, nav] = items;
    const span = nav.to!.getTime() - nav.from!.getTime();
    expect(span).toBeLessThan(20 * 60_000);
    expect(navamsaOf(lagnaLongitude(new Date(t0), place)) + 1).toBe(nav.value);
    expect(nav.from!.getTime()).toBeGreaterThanOrEqual(lagna.from!.getTime() - 15 * 60_000);
  });
});

describe('favourable traits', () => {
  it('weekday lords', () => {
    expect(dayTraits(0)).toMatchObject({ lord: 'Sun', number: 1, direction: 'East' });
    expect(dayTraits(4)).toMatchObject({ lord: 'Jupiter', colours: ['Yellow', 'Gold'], day: 4 });
  });
  it('personal traits come from the Moon-sign lord', () => {
    expect(personalTraits(2)).toMatchObject({ lord: 'Venus', day: 5 }); // Vrishabha → Venus → Friday
    expect(personalTraits(11)).toMatchObject({ lord: 'Saturn', day: 6 });
  });
  it('tarabala', () => {
    expect(tarabala(4, 4)).toMatchObject({ tara: 1, key: 'Janma', quality: 'neutral' });
    expect(tarabala(4, 6)).toMatchObject({ tara: 3, key: 'Vipat', quality: 'bad' });
    expect(tarabala(4, 12)).toMatchObject({ tara: 9, key: 'ParamaMitra', quality: 'good' });
    expect(tarabala(27, 1)).toMatchObject({ tara: 2, quality: 'good' });
  });
  it('chandrabala', () => {
    expect(chandrabala(2, 2)).toEqual({ house: 1, quality: 'good' });
    expect(chandrabala(2, 3)).toEqual({ house: 2, quality: 'bad' });
    expect(chandrabala(12, 5)).toEqual({ house: 6, quality: 'good' });
  });
});
