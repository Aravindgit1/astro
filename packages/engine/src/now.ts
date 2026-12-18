/**
 * "Right now" summary for people who do not know the terms: is the current moment one
 * traditionally avoided for new work, a good one, or neither (then the Choghadiya decides),
 * and when the next good and next avoided windows start.
 */
import type { ChoghadiyaSlot } from './choghadiya';
import type { Kaal, Period } from './kaal';
import type { Muhurtas } from './muhurta';

export type GoodWindow = 'brahma' | 'abhijit' | 'amritKaal';
export type BadWindow = 'rahuKaal' | 'yamaganda' | 'gulika' | 'durmuhurtam' | 'varjyam';
export interface Window<K extends string> extends Period {
  kind: K;
}

export interface DayTimings {
  kaal: Kaal | null;
  muhurtas: Muhurtas | null;
  durmuhurtas: Period[];
  varjyam: Period[];
  amritKaal: Period[];
  choghadiya: ChoghadiyaSlot[];
}

export interface NowStatus {
  /** Avoided window we are in; when several overlap, the one that lasts longest. */
  bad?: Window<BadWindow>;
  /** Good window we are in; only set when not inside an avoided one. */
  good?: Window<GoodWindow>;
  /** Current Choghadiya slot. */
  choghadiya?: ChoghadiyaSlot;
  nextGood?: Window<GoodWindow>;
  nextBad?: Window<BadWindow>;
}

export function nowStatus(t: DayTimings, now: Date): NowStatus {
  const bad: Window<BadWindow>[] = [];
  const good: Window<GoodWindow>[] = [];
  if (t.kaal) for (const kind of ['rahuKaal', 'yamaganda', 'gulika'] as const) bad.push({ kind, ...t.kaal[kind] });
  for (const p of t.durmuhurtas) bad.push({ kind: 'durmuhurtam', ...p });
  for (const p of t.varjyam) bad.push({ kind: 'varjyam', ...p });
  if (t.muhurtas) {
    good.push({ kind: 'brahma', ...t.muhurtas.brahma });
    if (!t.muhurtas.abhijit.notRecommended) good.push({ kind: 'abhijit', start: t.muhurtas.abhijit.start, end: t.muhurtas.abhijit.end });
  }
  for (const p of t.amritKaal) good.push({ kind: 'amritKaal', ...p });

  const inside = (w: Period) => w.start <= now && now < w.end;
  const active = <K extends string>(l: Window<K>[]) => l.filter(inside).sort((a, b) => +b.end - +a.end)[0];
  const next = <K extends string>(l: Window<K>[]) => l.filter((w) => w.start > now).sort((a, b) => +a.start - +b.start)[0];

  const badNow = active(bad);
  return {
    bad: badNow,
    good: badNow ? undefined : active(good),
    choghadiya: t.choghadiya.find(inside),
    nextGood: next(good),
    nextBad: next(bad),
  };
}
