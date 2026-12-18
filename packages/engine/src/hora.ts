/** Hora (§6.10): 24 planetary hours, 12 by day and 12 by night. */
import type { Graha } from '@astro/data';
import { divide, type TimeSlot } from './choghadiya';
import type { VedicDay } from './sun';

export const CHALDEAN: Graha[] = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
/** Index in CHALDEAN of each weekday lord, Sunday..Saturday. */
export const HORA_START = [3, 6, 2, 5, 1, 4, 0];

export const horaLord = (w: number, k: number): Graha => CHALDEAN[(HORA_START[w] + k) % 7];

export function horas(day: VedicDay): TimeSlot<Graha>[] {
  const parts = [...divide(day.sunrise, day.sunset, 12), ...divide(day.sunset, day.nextSunrise, 12)];
  return parts.map((p, k) => ({ ...p, key: horaLord(day.vara, k) }));
}
