import { describe, expect, it } from 'vitest';
import { nowStatus, type DayTimings } from '../src';

const at = (h: number, m = 0) => new Date(Date.UTC(2026, 0, 1, h, m));
const p = (a: number, b: number) => ({ start: at(a), end: at(b) });

const base: DayTimings = {
  kaal: { rahuKaal: p(10, 11), yamaganda: p(13, 14), gulika: p(15, 16) },
  muhurtas: { brahma: p(4, 5), abhijit: { ...p(11, 12), notRecommended: false } } as DayTimings['muhurtas'],
  durmuhurtas: [p(10, 12)],
  varjyam: [],
  amritKaal: [p(17, 18)],
  choghadiya: [{ ...p(6, 9), key: 'Labh', number: 4, quality: 'good', period: 'day' } as DayTimings['choghadiya'][number]],
};

describe('nowStatus', () => {
  it('reports the longest avoided window and ignores good ones while inside it', () => {
    const s = nowStatus(base, at(11, 30)); // Abhijit and Durmuhurtam overlap
    expect(s.bad?.kind).toBe('durmuhurtam');
    expect(s.good).toBeUndefined();
    expect(s.nextBad?.kind).toBe('yamaganda');
    expect(s.nextGood?.kind).toBe('amritKaal');
  });

  it('reports a good window, and the Choghadiya slot otherwise', () => {
    expect(nowStatus(base, at(4, 30)).good?.kind).toBe('brahma');
    const s = nowStatus(base, at(7));
    expect(s.bad).toBeUndefined();
    expect(s.good).toBeUndefined();
    expect(s.choghadiya?.key).toBe('Labh');
    expect(s.nextGood?.kind).toBe('abhijit');
  });

  it('skips Abhijit when it is not recommended', () => {
    const t = { ...base, muhurtas: { ...base.muhurtas!, abhijit: { ...base.muhurtas!.abhijit, notRecommended: true } } };
    expect(nowStatus(t, at(7)).nextGood?.kind).toBe('amritKaal');
  });
});
