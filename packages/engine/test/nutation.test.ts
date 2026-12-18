import { describe, expect, it } from 'vitest';
import { ayanamsa, centuriesTT, findCrossing, lahiri, nutationLongitude, siderealLongitude } from '../src';

describe('true ayanamsa', () => {
  it('is mean Lahiri plus nutation in longitude (|Δψ| < 20″)', () => {
    const t = new Date('2026-01-14T09:00:00Z');
    expect(ayanamsa(t) - lahiri(centuriesTT(t))).toBeCloseTo(nutationLongitude(t), 10);
    expect(Math.abs(nutationLongitude(t)) * 3600).toBeLessThan(20);
  });
  it('Makara Sankranti 2026 falls on 14 Jan around 15:13 IST', () => {
    const s = findCrossing((x) => siderealLongitude('Sun', x), 270, new Date('2026-01-12T00:00:00Z'), 120)!;
    const ist = new Date(s.getTime() + 5.5 * 3_600_000);
    expect(ist.toISOString().slice(0, 16)).toMatch(/^2026-01-14T15:1[2-4]$/);
  });
});
