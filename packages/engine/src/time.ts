/**
 * Time and location helpers (§6.1).
 *
 * Every instant inside the engine is a UTC `Date`. Local (wall-clock) time only
 * exists at the edges: converting user input in, and formatting output for display.
 * Conversion uses Intl + the IANA zone, so historical offsets (e.g. India's
 * +6:30 war time 1942–45) and DST abroad are handled by the tz database.
 */

export interface CivilDate {
  year: number;
  /** 1–12 */
  month: number;
  day: number;
}

export interface LocalDateTime extends CivilDate {
  hour: number;
  minute: number;
  second?: number;
}

export interface Place {
  latitude: number;
  longitude: number;
  /** IANA zone, e.g. "Asia/Kolkata" */
  timezone: string;
  /** metres above sea level; defaults to 0 */
  elevation?: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timezone: string): Intl.DateTimeFormat {
  let f = formatters.get(timezone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(timezone, f);
  }
  return f;
}

export interface ZonedParts extends LocalDateTime {
  second: number;
  /** 0 = Sunday (civil weekday, not the Vedic vara) */
  weekday: number;
}

/** Wall-clock parts of `date` in `timezone`. */
export function zonedParts(date: Date, timezone: string): ZonedParts {
  const parts = formatterFor(timezone).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const hour = get('hour') % 24;
  return {
    year,
    month,
    day,
    hour,
    minute: get('minute'),
    second: get('second'),
    weekday: weekdayOf({ year, month, day }),
  };
}

/** Offset of `timezone` from UTC at `date`, in milliseconds (local − UTC). */
export function tzOffsetMs(date: Date, timezone: string): number {
  const whole = new Date(Math.floor(date.getTime() / 1000) * 1000);
  const p = zonedParts(whole, timezone);
  return utcMs(p) - whole.getTime();
}

function utcMs(p: LocalDateTime): number {
  const d = new Date(0);
  d.setUTCFullYear(p.year, p.month - 1, p.day);
  d.setUTCHours(p.hour, p.minute, p.second ?? 0, 0);
  return d.getTime();
}

/**
 * Local wall-clock time in `timezone` → UTC instant.
 * For a time inside a DST gap the result is shifted forward by the gap;
 * for an ambiguous time (DST overlap) the earlier offset is used.
 */
export function zonedToUtc(local: LocalDateTime, timezone: string): Date {
  const asUtc = utcMs(local);
  const off1 = tzOffsetMs(new Date(asUtc), timezone);
  let t = asUtc - off1;
  const off2 = tzOffsetMs(new Date(t), timezone);
  if (off2 !== off1) t = asUtc - off2;
  return new Date(t);
}

/** UTC instant of local midnight starting `date` in `timezone`. */
export function localMidnight(date: CivilDate, timezone: string): Date {
  return zonedToUtc({ ...date, hour: 0, minute: 0, second: 0 }, timezone);
}

export function addDays(date: CivilDate, days: number): CivilDate {
  const d = new Date(utcMs({ ...date, hour: 12, minute: 0 }) + days * 86_400_000);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/** Civil weekday of a calendar date, 0 = Sunday. */
export function weekdayOf(date: CivilDate): number {
  return new Date(utcMs({ ...date, hour: 12, minute: 0 })).getUTCDay();
}

/** Calendar date of `date` in `timezone`. */
export function civilDateOf(date: Date, timezone: string): CivilDate {
  const p = zonedParts(date, timezone);
  return { year: p.year, month: p.month, day: p.day };
}

/** Julian Day (UT) of a JS Date. */
export function julianDay(date: Date): number {
  return date.getTime() / 86_400_000 + 2440587.5;
}

export const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;
