/**
 * Sunrise, sunset, moonrise, moonset (§6.4).
 *
 * Sun: upper limb with standard refraction (Astronomy Engine's SearchRiseSet).
 * Moon: centre of the disc at the true horizon, topocentric, no refraction.
 * Both are the conventions Drik Panchang uses. Checked against 5 cities in
 * test/golden: the Moon matches within 20 s this way, but is 3–6 min off with
 * upper limb and refraction.
 *
 * Returns null when the event does not happen in the window (polar day/night,
 * or a day without moonrise).
 */
import { Body, Observer, SearchAltitude, SearchRiseSet } from '../vendor/astronomy';
import { addDays, civilDateOf, localMidnight, weekdayOf, type CivilDate, type Place } from './time';

function observerOf(place: Place): Observer {
  return new Observer(place.latitude, place.longitude, place.elevation ?? 0);
}

function eventOn(body: Body, direction: 1 | -1, date: CivilDate, place: Place): Date | null {
  const start = localMidnight(date, place.timezone);
  const end = localMidnight(addDays(date, 1), place.timezone);
  const t = SearchRiseSet(body, observerOf(place), direction, start, (end.getTime() - start.getTime()) / 86_400_000);
  return t ? t.date : null;
}

export const sunriseOn = (date: CivilDate, place: Place) => eventOn(Body.Sun, +1, date, place);
export const sunsetOn = (date: CivilDate, place: Place) => eventOn(Body.Sun, -1, date, place);
/** First moonrise (+1) or moonset (-1) in [from, to): centre of the disc at 0° altitude, no refraction. */
export function moonEventBetween(direction: 1 | -1, from: Date, to: Date, place: Place): Date | null {
  const t = SearchAltitude(Body.Moon, observerOf(place), direction, from, (to.getTime() - from.getTime()) / 86_400_000, 0);
  return t ? t.date : null;
}

/** Moon event on the civil day (midnight to midnight in the place's zone). */
function moonOn(direction: 1 | -1, date: CivilDate, place: Place): Date | null {
  return moonEventBetween(direction, localMidnight(date, place.timezone), localMidnight(addDays(date, 1), place.timezone), place);
}

export const moonriseOn = (date: CivilDate, place: Place) => moonOn(+1, date, place);
export const moonsetOn = (date: CivilDate, place: Place) => moonOn(-1, date, place);

/**
 * Everything the day-division tools (Choghadiya, Kaal, Hora, Muhurta) need.
 * `vara` is the Vedic weekday: the civil weekday of the date whose sunrise begins the day.
 */
export interface VedicDay {
  date: CivilDate;
  vara: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  /** Sunset of the previous civil day (start of the night before this sunrise). */
  prevSunset: Date;
}

/** Sunrise-based day for a civil date. Null at polar latitudes when any of the 4 events is missing. */
export function vedicDay(date: CivilDate, place: Place): VedicDay | null {
  const sunrise = sunriseOn(date, place);
  const sunset = sunsetOn(date, place);
  const nextSunrise = sunriseOn(addDays(date, 1), place);
  const prevSunset = sunsetOn(addDays(date, -1), place);
  if (!sunrise || !sunset || !nextSunrise || !prevSunset) return null;
  if (!(sunrise < sunset && sunset < nextSunrise && prevSunset < sunrise)) return null;
  return { date, vara: weekdayOf(date), sunrise, sunset, nextSunrise, prevSunset };
}

/**
 * The Vedic day containing `instant`: before sunrise it is still the previous
 * civil date's day (§6.1). Null at polar latitudes.
 */
export function vedicDayAt(instant: Date, place: Place): VedicDay | null {
  const civil = civilDateOf(instant, place.timezone);
  const today = vedicDay(civil, place);
  if (today && instant >= today.sunrise) return today;
  return vedicDay(addDays(civil, -1), place);
}
