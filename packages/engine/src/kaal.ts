/** Rahu Kaal, Yamaganda, Gulika (§6.8): one of 8 equal day parts, by weekday. */
import { divide } from './choghadiya';
import type { VedicDay } from './sun';

/** 1-based day part, index = weekday (0 = Sunday). */
export const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
export const YAMAGANDA_PART = [5, 4, 3, 2, 1, 7, 6];
export const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

export interface Period {
  start: Date;
  end: Date;
}

export interface Kaal {
  rahuKaal: Period;
  yamaganda: Period;
  gulika: Period;
}

export function kaal(day: Pick<VedicDay, 'sunrise' | 'sunset' | 'vara'>): Kaal {
  const parts = divide(day.sunrise, day.sunset, 8);
  return {
    rahuKaal: parts[RAHU_PART[day.vara] - 1],
    yamaganda: parts[YAMAGANDA_PART[day.vara] - 1],
    gulika: parts[GULIKA_PART[day.vara] - 1],
  };
}
