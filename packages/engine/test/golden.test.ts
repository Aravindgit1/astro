/**
 * Golden reference cases (§8). Each JSON file in ./golden is one city + date,
 * checked by hand against a reference (e.g. Drik Panchang, viewed in a browser —
 * never scraped). Times are local wall-clock "YYYY-MM-DDTHH:mm" in the place's zone.
 * See golden/README.md for the format.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { amritKaal, durmuhurtas, kaal, kundli, muhurtas, panchang, varjyam, zonedToUtc, type Period, type Place, type Span } from '../src';

interface ExpectedSpan {
  key: string;
  end: string;
}
/** [start, end] — "HH:mm" on the case's date, or "YYYY-MM-DDTHH:mm" for another day. */
type Window = [string, string];
interface GoldenCase {
  id: string;
  source: string;
  place: Place & { name: string };
  date: string;
  expected: {
    sunrise?: string;
    sunset?: string;
    moonrise?: string;
    moonset?: string;
    tithi?: ExpectedSpan[];
    nakshatra?: ExpectedSpan[];
    yoga?: ExpectedSpan[];
    karana?: ExpectedSpan[];
    rahuKaal?: Window;
    yamaganda?: Window;
    gulika?: Window;
    abhijit?: Window;
    brahma?: Window;
    /** Each listed window must match one the engine gives; unlisted engine windows are not checked. */
    durmuhurtam?: Window[];
    amritKaal?: Window[];
    varjyam?: Window[];
  };
  kundli?: { birthTime: string; lagnaSign: number; lagnaDegree?: number };
}

const TOL_RISE_MS = 60_000 + 30_000; // ±1 min, plus rounding of the reference
const TOL_END_MS = 120_000 + 30_000; // ±2 min

const dir = join(__dirname, 'golden');
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));

function local(s: string, tz: string): Date {
  const [d, t = '00:00'] = s.split('T');
  const [year, month, day] = d.split('-').map(Number);
  const [hour, minute] = t.split(':').map(Number);
  return zonedToUtc({ year, month, day, hour, minute }, tz);
}

function checkSpans(actual: Span[], expected: ExpectedSpan[], tz: string) {
  for (const e of expected) {
    const a = actual.find((s) => s.key === e.key);
    expect(a, `missing ${e.key}`).toBeDefined();
    expect(Math.abs(a!.end!.getTime() - local(e.end, tz).getTime()), `${e.key} end`).toBeLessThanOrEqual(TOL_END_MS);
  }
}

describe.skipIf(files.length === 0)('golden cases', () => {
  for (const file of files) {
    const g: GoldenCase = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    it(`${g.id} (${g.source})`, () => {
      const tz = g.place.timezone;
      const [year, month, day] = g.date.split('-').map(Number);
      const p = panchang({ year, month, day }, g.place);
      const at = (s: string) => local(s.includes('T') ? s : `${g.date}T${s}`, tz);
      const near = (actual: Date | null | undefined, exp: string | undefined, label: string, tol = TOL_RISE_MS) => {
        if (!exp) return;
        expect(actual, label).toBeTruthy();
        expect(Math.abs(actual!.getTime() - at(exp).getTime()), label).toBeLessThanOrEqual(tol);
      };
      near(p.sunrise, g.expected.sunrise, 'sunrise');
      near(p.sunset, g.expected.sunset, 'sunset');
      near(p.moonrise, g.expected.moonrise, 'moonrise');
      near(p.moonset, g.expected.moonset, 'moonset');
      if (g.expected.tithi) checkSpans(p.tithis, g.expected.tithi, tz);
      if (g.expected.nakshatra) checkSpans(p.nakshatras, g.expected.nakshatra, tz);
      if (g.expected.yoga) checkSpans(p.yogas, g.expected.yoga, tz);
      if (g.expected.karana) checkSpans(p.karanas, g.expected.karana, tz);

      if (p.day) {
        const k = kaal(p.day);
        const m = muhurtas(p.day);
        const period = (actual: Period, exp: Window | undefined, label: string) => {
          if (!exp) return;
          near(actual.start, exp[0], `${label} start`, TOL_END_MS);
          near(actual.end, exp[1], `${label} end`, TOL_END_MS);
        };
        period(k.rahuKaal, g.expected.rahuKaal, 'rahuKaal');
        period(k.yamaganda, g.expected.yamaganda, 'yamaganda');
        period(k.gulika, g.expected.gulika, 'gulika');
        period(m.abhijit, g.expected.abhijit, 'abhijit');
        period(m.brahma, g.expected.brahma, 'brahma');
        const windows = (actual: Period[], exp: Window[] | undefined, label: string) => {
          for (const w of exp ?? []) {
            const target = at(w[0]).getTime();
            const a = actual.find((x) => Math.abs(x.start.getTime() - target) <= TOL_END_MS);
            expect(a, `${label} ${w[0]}–${w[1]}`).toBeDefined();
            near(a!.end, w[1], `${label} end`, TOL_END_MS);
          }
        };
        windows(durmuhurtas(p.day), g.expected.durmuhurtam, 'durmuhurtam');
        windows(amritKaal(p.nakshatras, p.day.sunrise, p.day.nextSunrise), g.expected.amritKaal, 'amritKaal');
        windows(varjyam(p.nakshatras, p.day.sunrise, p.day.nextSunrise), g.expected.varjyam, 'varjyam');
      }

      if (g.kundli) {
        const [h, m] = g.kundli.birthTime.split(':').map(Number);
        const k = kundli({ local: { year, month, day, hour: h, minute: m }, place: g.place });
        expect(k.lagna.sign).toBe(g.kundli.lagnaSign);
        if (g.kundli.lagnaDegree !== undefined) expect(Math.abs(k.lagna.degreeInSign - g.kundli.lagnaDegree)).toBeLessThanOrEqual(0.1);
      }
    });
  }
});
