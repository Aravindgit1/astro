/**
 * Canonical English keys for every Panchang/Jyotish name table.
 *
 * These keys are stable identifiers: the engine returns them, and the UI
 * translates them through packages/i18n (en / hi / te). Do not rename a key
 * without updating every translation file.
 */

/** Tithi 1–30. Index 0 here = tithi 1. 1–15 Shukla, 16–30 Krishna. */
const TITHI_BASE = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
] as const;
export const TITHIS: readonly string[] = [
  ...TITHI_BASE, 'Purnima',
  ...TITHI_BASE, 'Amavasya',
];

export const PAKSHAS = ['Shukla', 'Krishna'] as const;

/** Nakshatra 1–27. Index 0 = Ashwini. */
export const NAKSHATRAS: readonly string[] = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni',
  'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha',
  'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana',
  'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

/** Yoga 1–27. Index 0 = Vishkambha. */
export const YOGAS: readonly string[] = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
  'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata',
  'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

/** The 7 movable karanas, in cycle order. */
export const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti'] as const;
/** The 4 fixed karanas. */
export const FIXED_KARANAS = ['Kimstughna', 'Shakuni', 'Chatushpada', 'Naga'] as const;

/** Vara, index 0 = Sunday (same as JS getUTCDay()). */
export const VARAS: readonly string[] = [
  'Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara',
];

/** Rashi, index 0 = Mesha (Aries). */
export const RASHIS: readonly string[] = [
  'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
  'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
];

/** Grahas, using engine identifiers. */
export const GRAHAS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as const;
export type Graha = (typeof GRAHAS)[number];

/** Amanta lunar months, index 0 = Chaitra. */
export const LUNAR_MONTHS: readonly string[] = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
  'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
];

/** Choghadiya names, index = weekday lord order used in §6.7 (0 = Sunday's Udveg). */
export const CHOGHADIYAS = ['Udveg', 'Amrit', 'Rog', 'Labh', 'Shubh', 'Chal', 'Kaal'] as const;
export type ChoghadiyaName = (typeof CHOGHADIYAS)[number];

/** Ashtakoot kootas in traditional order, with maximum points (total 36). */
export const KOOTAS = ['Varna', 'Vashya', 'Tara', 'Yoni', 'GrahaMaitri', 'Gana', 'Bhakoot', 'Nadi'] as const;
export type KootaName = (typeof KOOTAS)[number];

/** Varna, index 0 = highest. */
export const VARNAS = ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra'] as const;
export const VASHYAS = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'] as const;
export const YONIS = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat',
  'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion',
] as const;
export const GANAS = ['Deva', 'Manushya', 'Rakshasa'] as const;
export const NADIS = ['Adi', 'Madhya', 'Antya'] as const;

/** Colours associated with the planets (traditional). */
export const COLOURS = ['Orange', 'Red', 'White', 'Silver', 'Maroon', 'Green', 'Yellow', 'Gold', 'Pink', 'Black', 'DarkBlue'] as const;
export type Colour = (typeof COLOURS)[number];

export const DIRECTIONS = ['East', 'SouthEast', 'South', 'SouthWest', 'West', 'NorthWest', 'North', 'NorthEast'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** The 9 taras, counted from the birth nakshatra. Index 0 = Janma (1st). */
export const TARAS = ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra', 'ParamaMitra'] as const;

/** Ritus by pairs of Amanta months, index 0 = Vasanta (Chaitra–Vaishakha). */
export const RITUS = ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishira'] as const;
export const AYANAS = ['Uttarayana', 'Dakshinayana'] as const;
