/** Choghadiya (§6.7): 8 day and 8 night slots. */
import { CHOGHADIYAS, type ChoghadiyaName } from '@astro/data';
import type { VedicDay } from './sun';

export type Quality = 'good' | 'neutral' | 'bad';

export const CHOGHADIYA_QUALITY: Record<ChoghadiyaName, Quality> = {
  Amrit: 'good',
  Shubh: 'good',
  Labh: 'good',
  Chal: 'neutral',
  Udveg: 'bad',
  Rog: 'bad',
  Kaal: 'bad',
};

/** w = Vedic weekday (0 = Sunday), i = 0..7 */
export const daySlot = (w: number, i: number): ChoghadiyaName => CHOGHADIYAS[(w + 5 * i) % 7];
export const nightSlot = (w: number, i: number): ChoghadiyaName => CHOGHADIYAS[(w + 4 * (i + 1)) % 7];

export interface TimeSlot<K extends string = string> {
  key: K;
  start: Date;
  end: Date;
}

export interface ChoghadiyaSlot extends TimeSlot<ChoghadiyaName> {
  quality: Quality;
  period: 'day' | 'night';
}

/** Split [start, end) into n equal parts. */
export function divide(start: Date, end: Date, n: number): { start: Date; end: Date }[] {
  const len = (end.getTime() - start.getTime()) / n;
  return Array.from({ length: n }, (_, i) => ({
    start: new Date(Math.round(start.getTime() + i * len)),
    end: new Date(Math.round(start.getTime() + (i + 1) * len)),
  }));
}

export function choghadiya(day: VedicDay): ChoghadiyaSlot[] {
  const dayParts = divide(day.sunrise, day.sunset, 8).map((p, i) => {
    const key = daySlot(day.vara, i);
    return { ...p, key, quality: CHOGHADIYA_QUALITY[key], period: 'day' as const };
  });
  const nightParts = divide(day.sunset, day.nextSunrise, 8).map((p, i) => {
    const key = nightSlot(day.vara, i);
    return { ...p, key, quality: CHOGHADIYA_QUALITY[key], period: 'night' as const };
  });
  return [...dayParts, ...nightParts];
}

/** The slot containing `now`, if any. */
export function currentSlot<T extends { start: Date; end: Date }>(slots: T[], now: Date): T | undefined {
  return slots.find((s) => s.start <= now && now < s.end);
}
