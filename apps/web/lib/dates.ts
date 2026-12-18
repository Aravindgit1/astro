import { civilDateOf, type CivilDate } from '@astro/engine';

const pad = (n: number) => String(n).padStart(2, '0');
export const toIso = (d: CivilDate) => `${String(d.year).padStart(4, '0')}-${pad(d.month)}-${pad(d.day)}`;
export function fromIso(s: string): CivilDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? { year: +m[1], month: +m[2], day: +m[3] } : null;
}
export const todayIn = (timezone: string) => civilDateOf(new Date(), timezone);
export const sameDate = (a: CivilDate, b: CivilDate) => a.year === b.year && a.month === b.month && a.day === b.day;
