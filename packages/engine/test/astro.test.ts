import { describe, expect, it } from 'vitest';
import { MoonPhase, SearchMoonPhase, Seasons } from '../vendor/astronomy';
import {
  choghadiya,
  elongation,
  findCrossing,
  kundli,
  lahiri,
  manglik,
  meanNode,
  panchang,
  siderealLongitude,
  sunTropical,
  vedicDay,
  vedicDayAt,
  zonedParts,
  zonedToUtc,
  type Place,
} from '../src';

const HYD: Place = { latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };
const DELHI: Place = { latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata' };
const NYC: Place = { latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' };
const TROMSO: Place = { latitude: 69.6492, longitude: 18.9553, timezone: 'Europe/Oslo' };

describe('time (§6.1)', () => {
  it('handles India war time (+6:30) in 1943', () => {
    const utc = zonedToUtc({ year: 1943, month: 6, day: 1, hour: 12, minute: 0 }, 'Asia/Kolkata');
    expect(utc.toISOString()).toBe('1943-06-01T05:30:00.000Z');
  });
  it('handles IST and US DST', () => {
    expect(zonedToUtc({ year: 2026, month: 12, day: 2, hour: 5, minute: 30 }, 'Asia/Kolkata').toISOString()).toBe(
      '2026-12-02T00:00:00.000Z',
    );
    expect(zonedToUtc({ year: 2026, month: 7, day: 1, hour: 12, minute: 0 }, 'America/New_York').toISOString()).toBe(
      '2026-07-01T16:00:00.000Z',
    );
    expect(zonedToUtc({ year: 2026, month: 1, day: 1, hour: 12, minute: 0 }, 'America/New_York').toISOString()).toBe(
      '2026-01-01T17:00:00.000Z',
    );
  });
  it('round-trips through zonedParts', () => {
    const p = zonedParts(new Date('2026-03-08T07:30:00Z'), 'America/New_York');
    expect([p.hour, p.minute]).toEqual([3, 30]); // just after the spring-forward gap
  });
});

describe('ayanamsa (§6.2)', () => {
  it('equals the Lahiri definition at the 1956 epoch', () => {
    expect(lahiri((2435553.5 - 2451545.0) / 36525)).toBeCloseTo(23.250182778, 8);
  });
  it('precesses about 50.3″ per year and is ≈24.2° in 2026', () => {
    expect((lahiri(0.01) - lahiri(0)) * 3600).toBeCloseTo(50.29, 1);
    expect(lahiri(0.26)).toBeGreaterThan(24.2);
    expect(lahiri(0.26)).toBeLessThan(24.25);
  });
});

describe('positions (§6.3)', () => {
  it('Sun is at 0° tropical at the 2026 March equinox (2026-03-20 14:46 UTC)', () => {
    const lon = sunTropical(new Date('2026-03-20T14:46:00Z'));
    const d = ((lon + 180) % 360) - 180;
    expect(Math.abs(d)).toBeLessThan(0.01);
    const eq = Seasons(2026).mar_equinox.date;
    expect(Math.abs(eq.getTime() - Date.parse('2026-03-20T14:46:00Z'))).toBeLessThan(90_000);
  });
  it('mean node at J2000 is 125.04452°', () => {
    expect(meanNode(0)).toBeCloseTo(125.04452, 6);
  });
  it('Ketu is opposite Rahu', () => {
    const t = new Date('2026-12-02T00:00:00Z');
    const d = siderealLongitude('Ketu', t) - siderealLongitude('Rahu', t);
    expect(((d % 360) + 360) % 360).toBeCloseTo(180, 9);
  });
});

describe('search (§6.6)', () => {
  it('findCrossing on the same angle matches Astronomy Engine new-moon search within 2 s', () => {
    const start = new Date('2026-12-01T00:00:00Z');
    const nm = SearchMoonPhase(0, start, 40)!.date;
    const ours = findCrossing((t) => MoonPhase(t), 0, start, 40 * 24)!;
    expect(Math.abs(ours.getTime() - nm.getTime())).toBeLessThan(2000);
  });
  it('apparent-position Amavasya end differs from geometric new moon only by aberration (< 60 s)', () => {
    const start = new Date('2026-12-01T00:00:00Z');
    const nm = SearchMoonPhase(0, start, 40)!.date;
    const ours = findCrossing(elongation, 0, start, 40 * 24)!;
    expect(Math.abs(ours.getTime() - nm.getTime())).toBeLessThan(60_000);
  });
});

describe('panchang (§6.4–6.5)', () => {
  const p = panchang({ year: 2026, month: 12, day: 2 }, HYD);

  it('Hyderabad sunrise/sunset are plausible local times', () => {
    const rise = zonedParts(p.sunrise!, HYD.timezone);
    const set = zonedParts(p.sunset!, HYD.timezone);
    expect(rise.hour * 60 + rise.minute).toBeGreaterThan(6 * 60);
    expect(rise.hour * 60 + rise.minute).toBeLessThan(6 * 60 + 45);
    expect(set.hour * 60 + set.minute).toBeGreaterThan(17 * 60 + 15);
    expect(set.hour * 60 + set.minute).toBeLessThan(18 * 60);
  });

  it('vara is the civil weekday of the sunrise date (2 Dec 2026 = Wednesday)', () => {
    expect(p.vara.key).toBe('Budhavara');
  });

  it('element spans are contiguous and cover sunrise → next sunrise', () => {
    for (const spans of [p.tithis, p.nakshatras, p.yogas, p.karanas, p.moonSigns]) {
      expect(spans[0].start!.getTime()).toBeLessThanOrEqual(p.sunrise!.getTime());
      expect(spans[spans.length - 1].end!.getTime()).toBeGreaterThanOrEqual(p.day!.nextSunrise.getTime());
      for (let i = 1; i < spans.length; i++) expect(spans[i].start!.getTime()).toBe(spans[i - 1].end!.getTime());
    }
  });

  it('karana count is 2 per tithi', () => {
    expect(p.karanas.length).toBeGreaterThanOrEqual(2);
    expect(p.karanas.length).toBeLessThanOrEqual(4);
  });

  it('finds kshaya and vriddhi tithis over a year', () => {
    let kshaya = 0;
    let vriddhi = 0;
    for (let d = 0; d < 365; d += 1) {
      const date = new Date(Date.UTC(2026, 0, 1 + d));
      const day = panchang({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }, DELHI);
      kshaya += day.tithis.filter((t) => t.kshaya).length;
      if (day.vriddhiTithi) vriddhi++;
    }
    // ~371 tithis in 365 days ⇒ kshaya − vriddhi ≈ 6; each typically 4–12 per year.
    expect(kshaya).toBeGreaterThan(2);
    expect(vriddhi).toBeGreaterThan(1);
    expect(kshaya - vriddhi).toBeGreaterThanOrEqual(4);
    expect(kshaya - vriddhi).toBeLessThanOrEqual(8);
  }, 60_000);

  it('works for a US city across a DST change', () => {
    const day = vedicDay({ year: 2026, month: 3, day: 8 }, NYC)!;
    expect(choghadiya(day)).toHaveLength(16);
  });

  it('polar night does not crash', () => {
    const polar = panchang({ year: 2026, month: 12, day: 21 }, TROMSO);
    expect(polar.sunrise).toBeNull();
    expect(polar.day).toBeNull();
    expect(polar.tithis.length).toBeGreaterThan(0);
  });

  it('before sunrise the Vedic day is still the previous one', () => {
    const early = zonedToUtc({ year: 2026, month: 12, day: 2, hour: 4, minute: 0 }, HYD.timezone);
    expect(vedicDayAt(early, HYD)!.date).toEqual({ year: 2026, month: 12, day: 1 });
    const noon = zonedToUtc({ year: 2026, month: 12, day: 2, hour: 12, minute: 0 }, HYD.timezone);
    expect(vedicDayAt(noon, HYD)!.date).toEqual({ year: 2026, month: 12, day: 2 });
  });
});

describe('kundli (§6.11, §6.13)', () => {
  const k = kundli({ local: { year: 1990, month: 6, day: 15, hour: 10, minute: 30 }, place: HYD });

  it('has 9 grahas, 12 whole-sign houses starting at the Lagna sign', () => {
    expect(k.planets).toHaveLength(9);
    expect(k.houses[0]).toBe(k.lagna.sign);
    expect(new Set(k.houses).size).toBe(12);
    for (const p of k.planets) expect(k.houses[p.house - 1]).toBe(p.sign);
  });

  it('Sun is in sidereal Vrishabha on 1 June and Mithuna on 30 June', () => {
    const sunSign = (day: number) =>
      kundli({ local: { year: 1990, month: 6, day, hour: 12, minute: 0 }, place: HYD }).planets.find((p) => p.graha === 'Sun')!.signKey;
    expect(sunSign(1)).toBe('Vrishabha');
    expect(sunSign(30)).toBe('Mithuna');
  });

  it('Manglik result always carries the reason', () => {
    const m = manglik(k);
    expect(m.checks.map((c) => c.from)).toEqual(['lagna', 'moon', 'venus']);
    for (const c of m.checks) expect(c.marsHouse).toBeGreaterThanOrEqual(1);
  });
});
