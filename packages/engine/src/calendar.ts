/**
 * Calendar context for a day: lunar month (Amanta / Purnimanta, with Adhika),
 * Vikram and Shaka Samvat, Ritu, Ayana, and the solar months used in Tamil Nadu
 * and Kerala (with the Kollam era).
 */
import { AYANAS, LUNAR_MONTHS, RASHIS, RITUS } from '@astro/data';
import { ayanamsa, type AyanamsaId } from './ayanamsa';
import { norm360 } from './angles';
import { elongation } from './panchang';
import { sunTropical } from './positions';
import { findCrossing } from './search';
import { sunriseOn, sunsetOn } from './sun';
import { addDays, civilDateOf, DAY_MS, localMidnight, type CivilDate, type Place } from './time';

export type MonthSystem = 'amanta' | 'purnimanta';


const sunSid = (t: Date, id: AyanamsaId = 'lahiri') => norm360(sunTropical(t) - ayanamsa(t, id));
const sunSign = (t: Date) => Math.floor(sunSid(t) / 30); // 0 = Mesha

/** Mean synodic motion of the Moon relative to the Sun, degrees per day. */
const ELONG_PER_DAY = 12.19;

/** New moon at or before `t`. */
export function prevNewMoon(t: Date): Date {
  const back = elongation(t) / ELONG_PER_DAY + 2; // lands ~24° before the conjunction
  return findCrossing(elongation, 0, new Date(t.getTime() - back * DAY_MS), 5 * 24)!;
}

/** First new moon after `t`. */
export function nextNewMoon(t: Date): Date {
  const ahead = (360 - elongation(t)) / ELONG_PER_DAY - 2;
  return findCrossing(elongation, 0, new Date(t.getTime() + Math.max(ahead, 0.01) * DAY_MS), 5 * 24)!;
}

/** Sankranti (Sun entering its current sidereal sign) at or before `t`. */
export function prevSankranti(t: Date): Date {
  const into = sunSid(t) % 30;
  const target = sunSid(t) - into;
  return findCrossing((x) => sunSid(x), target, new Date(t.getTime() - (into + 2) * DAY_MS), 8 * 24)!;
}

export interface LunarMonth {
  /** 0 = Chaitra (see LUNAR_MONTHS). */
  index: number;
  key: string;
  adhika: boolean;
}

/**
 * Amanta lunar month containing `t`: named after the sign the Sun enters during it,
 * i.e. (Sun's sign at the opening new moon) + 1. No Sankranti between the two new
 * moons makes it Adhika (it takes the next month's name).
 */
export function amantaMonth(t: Date): LunarMonth & { start: Date; end: Date } {
  const start = prevNewMoon(t);
  const end = nextNewMoon(new Date(start.getTime() + DAY_MS));
  const s0 = sunSign(start);
  const index = (s0 + 1) % 12;
  return { index, key: LUNAR_MONTHS[index], adhika: s0 === sunSign(end), start, end };
}

/** Lunar month in the chosen system. Purnimanta moves Krishna paksha to the next month. */
export function lunarMonth(t: Date, system: MonthSystem): LunarMonth {
  const a = amantaMonth(t);
  if (system === 'amanta' || a.adhika || elongation(t) < 180) return { index: a.index, key: a.key, adhika: a.adhika };
  const index = (a.index + 1) % 12;
  return { index, key: LUNAR_MONTHS[index], adhika: false };
}

/** Vikram and Shaka Samvat years; both begin with Amanta Chaitra. */
export function samvat(t: Date, amantaIndex: number, timezone: string): { vikram: number; shaka: number } {
  const c = civilDateOf(t, timezone);
  // Pausha, Magha, Phalguna in Jan–May still belong to the year that began the previous spring
  const vikram = amantaIndex >= 9 && c.month <= 5 ? c.year + 56 : c.year + 57;
  return { vikram, shaka: vikram - 135 };
}

/** Ritu from the Amanta month: Chaitra–Vaishakha = Vasanta, … */
export const rituOf = (amantaIndex: number) => RITUS[Math.floor(amantaIndex / 2)];

/** Uttarayana from Makara to Mithuna Sankranti (sidereal), Dakshinayana from Karka to Dhanu. */
export const ayanaOf = (t: Date) => ([9, 10, 11, 0, 1, 2].includes(sunSign(t)) ? AYANAS[0] : AYANAS[1]);

export type SolarRule = 'tamil' | 'malayalam';

export interface SolarMonth {
  /** Sun's sidereal sign 1–12 (1 = Mesha → Chithirai / Medam). */
  sign: number;
  signKey: string;
  /** Day of the solar month, from 1. */
  day: number;
  /** Civil date of day 1. */
  start: CivilDate;
}

/**
 * Civil date on which the month starting with Sankranti `sk` begins.
 * Tamil: same day if the Sankranti is before sunset.
 * Malayalam: same day if it is before the end of the first 3/5 of daytime (madhyahna).
 */
function solarMonthStart(sk: Date, place: Place, rule: SolarRule): CivilDate {
  const c = civilDateOf(sk, place.timezone);
  const rise = sunriseOn(c, place);
  const set = sunsetOn(c, place);
  let cutoff: Date;
  if (rise && set) cutoff = rule === 'tamil' ? set : new Date(rise.getTime() + 0.6 * (set.getTime() - rise.getTime()));
  else cutoff = new Date(localMidnight(c, place.timezone).getTime() + (rule === 'tamil' ? 18 : 13.2) * 3_600_000);
  return sk < cutoff ? c : addDays(c, 1);
}

const dayNumber = (d: CivilDate) => Math.round(Date.UTC(d.year, d.month - 1, d.day) / DAY_MS);

export function solarMonth(date: CivilDate, place: Place, rule: SolarRule): SolarMonth {
  const endOfDay = localMidnight(addDays(date, 1), place.timezone);
  let sk = prevSankranti(new Date(endOfDay.getTime() - 1000));
  let start = solarMonthStart(sk, place, rule);
  if (dayNumber(start) > dayNumber(date)) {
    sk = prevSankranti(new Date(sk.getTime() - DAY_MS));
    start = solarMonthStart(sk, place, rule);
  }
  const sign = sunSign(new Date(sk.getTime() + 3_600_000)) + 1;
  return { sign, signKey: RASHIS[sign - 1], day: dayNumber(date) - dayNumber(start) + 1, start };
}

/** Kollam era (Kollavarsham) year; the year begins with Chingam (Simha) 1. */
export function kollamYear(date: CivilDate, solar: SolarMonth): number {
  return solar.sign >= 5 && solar.sign <= 9 && date.month >= 8 ? date.year - 824 : date.year - 825;
}
