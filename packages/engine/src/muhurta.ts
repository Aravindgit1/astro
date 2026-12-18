/** Abhijit and Brahma Muhurat (§6.9). */
import { divide } from './choghadiya';
import type { Period } from './kaal';
import type { VedicDay } from './sun';

export interface Muhurtas {
  /** 8th of 15 day muhurtas. */
  abhijit: Period & { notRecommended: boolean; reason?: 'wednesday' };
  /** 14th of 15 night muhurtas of the night ending at this sunrise. */
  brahma: Period;
}

export function muhurtas(day: VedicDay): Muhurtas {
  const dayM = divide(day.sunrise, day.sunset, 15);
  const nightM = divide(day.prevSunset, day.sunrise, 15);
  const wednesday = day.vara === 3;
  return {
    abhijit: { ...dayM[7], notRecommended: wednesday, ...(wednesday ? { reason: 'wednesday' as const } : {}) },
    brahma: nightM[13],
  };
}
