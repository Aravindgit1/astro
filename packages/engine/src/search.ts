/**
 * Generic angle-crossing search (§6.6).
 *
 * Finds the first instant after `start` when the increasing angle f(t) reaches `target`.
 * Steps forward (default 1 hour), then bisects to under 1 second.
 * Assumes f moves less than 180° per step, which holds for every Panchang angle.
 */
import { HOUR_MS } from './time';

/** Signed difference a − target folded to [−180, 180). */
function signedDiff(a: number, target: number): number {
  return ((((a - target) % 360) + 540) % 360) - 180;
}

export function findCrossing(
  f: (t: Date) => number,
  target: number,
  start: Date,
  maxHours: number,
  stepHours = 1,
): Date | null {
  const stepMs = stepHours * HOUR_MS;
  const limit = start.getTime() + maxHours * HOUR_MS;
  let t0 = start.getTime();
  if (signedDiff(f(start), target) >= 0) return start;
  while (t0 < limit) {
    const t1 = Math.min(t0 + stepMs, limit);
    if (signedDiff(f(new Date(t1)), target) >= 0) {
      let lo = t0;
      let hi = t1;
      while (hi - lo > 1000) {
        const mid = (lo + hi) / 2;
        if (signedDiff(f(new Date(mid)), target) >= 0) hi = mid;
        else lo = mid;
      }
      return new Date(Math.round(hi));
    }
    t0 = t1;
  }
  return null;
}
