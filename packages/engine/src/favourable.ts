/**
 * Favourable day / colour / number / direction, and the personal day checks
 * Tarabala and Chandrabala.
 *
 * The planet associations are the common traditional ones (weekday lords,
 * Chaldean numbers, directional guardians). They are guidance, not calculation,
 * and the UI says so.
 */
import { TARAS, type Colour, type Direction } from '@astro/data';
import { RASHI_LORDS } from './matching';

export type SevenLord = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn';

export interface Traits {
  lord: SevenLord;
  /** Weekday ruled by the planet, 0 = Sunday. */
  day: number;
  colours: Colour[];
  number: number;
  direction: Direction;
}

/** Weekday lords, index 0 = Sunday. */
export const VARA_LORDS: SevenLord[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

const TRAITS: Record<SevenLord, Omit<Traits, 'lord' | 'day'>> = {
  Sun: { colours: ['Orange', 'Red'], number: 1, direction: 'East' },
  Moon: { colours: ['White', 'Silver'], number: 2, direction: 'NorthWest' },
  Mars: { colours: ['Red', 'Maroon'], number: 9, direction: 'South' },
  Mercury: { colours: ['Green'], number: 5, direction: 'North' },
  Jupiter: { colours: ['Yellow', 'Gold'], number: 3, direction: 'NorthEast' },
  Venus: { colours: ['White', 'Pink'], number: 6, direction: 'SouthEast' },
  Saturn: { colours: ['Black', 'DarkBlue'], number: 8, direction: 'West' },
};

/** Swatch colours for the UI. */
export const COLOUR_HEX: Record<Colour, string> = {
  Orange: '#f28c28', Red: '#d32f2f', White: '#ffffff', Silver: '#c0c0c0', Maroon: '#800000', Green: '#2e8b57',
  Yellow: '#f5c518', Gold: '#d4a017', Pink: '#f4a7c0', Black: '#111111', DarkBlue: '#1f3a93',
};

export function traitsOf(lord: SevenLord): Traits {
  return { lord, day: VARA_LORDS.indexOf(lord), ...TRAITS[lord] };
}

/** Traits of the weekday lord (vara 0 = Sunday). */
export const dayTraits = (vara: number): Traits => traitsOf(VARA_LORDS[vara]);

/** Personal traits from the Moon-sign lord (sign 1–12). */
export const personalTraits = (moonSign: number): Traits => traitsOf(RASHI_LORDS[moonSign - 1] as SevenLord);

export type BalaQuality = 'good' | 'neutral' | 'bad';

export interface Tarabala {
  /** 1–9 */
  tara: number;
  key: (typeof TARAS)[number];
  quality: BalaQuality;
}

/** Tara of the day's nakshatra counted from the birth nakshatra (both 1–27). */
export function tarabala(birthNakshatra: number, dayNakshatra: number): Tarabala {
  const count = ((dayNakshatra - birthNakshatra + 27) % 27) + 1;
  const tara = ((count - 1) % 9) + 1;
  const quality: BalaQuality = tara === 1 ? 'neutral' : [3, 5, 7].includes(tara) ? 'bad' : 'good';
  return { tara, key: TARAS[tara - 1], quality };
}

export interface Chandrabala {
  /** House of the transiting Moon counted from the birth Moon sign. */
  house: number;
  quality: BalaQuality;
}

/** Transiting Moon in houses 1, 3, 6, 7, 10, 11 from the birth Moon sign is favourable. */
export function chandrabala(birthMoonSign: number, transitMoonSign: number): Chandrabala {
  const house = ((transitMoonSign - birthMoonSign + 12) % 12) + 1;
  return { house, quality: [1, 3, 6, 7, 10, 11].includes(house) ? 'good' : 'bad' };
}
