/**
 * Name syllables (Namakshara) of the Avakahada Chakra: the sound a newborn's name
 * traditionally starts with, from the Moon's nakshatra and pada at birth.
 *
 * North Indian tradition. Index [nakshatra - 1][pada - 1]. Devanagari is canonical;
 * Latin is a plain transliteration for readers who do not read Devanagari, so it
 * does not tell ट (Ta) from त (ta) — the Devanagari does.
 *
 * NOTE: some regional lists differ (e.g. Shravana is also given as Ju, Je, Jo, Gha when
 * Abhijit is counted). Cross-check against two sources before release.
 */
export const NAME_SYLLABLES_DEVA: readonly (readonly [string, string, string, string])[] = [
  ['चु', 'चे', 'चो', 'ला'], // Ashwini
  ['ली', 'लू', 'ले', 'लो'], // Bharani
  ['अ', 'ई', 'उ', 'ए'], // Krittika
  ['ओ', 'वा', 'वी', 'वू'], // Rohini
  ['वे', 'वो', 'का', 'की'], // Mrigashira
  ['कू', 'घ', 'ङ', 'छ'], // Ardra
  ['के', 'को', 'हा', 'ही'], // Punarvasu
  ['हू', 'हे', 'हो', 'डा'], // Pushya
  ['डी', 'डू', 'डे', 'डो'], // Ashlesha
  ['मा', 'मी', 'मू', 'मे'], // Magha
  ['मो', 'टा', 'टी', 'टू'], // Purva Phalguni
  ['टे', 'टो', 'पा', 'पी'], // Uttara Phalguni
  ['पू', 'ष', 'ण', 'ठ'], // Hasta
  ['पे', 'पो', 'रा', 'री'], // Chitra
  ['रू', 'रे', 'रो', 'ता'], // Swati
  ['ती', 'तू', 'ते', 'तो'], // Vishakha
  ['ना', 'नी', 'नू', 'ने'], // Anuradha
  ['नो', 'या', 'यी', 'यू'], // Jyeshtha
  ['ये', 'यो', 'भा', 'भी'], // Mula
  ['भू', 'धा', 'फा', 'ढा'], // Purva Ashadha
  ['भे', 'भो', 'जा', 'जी'], // Uttara Ashadha
  ['खी', 'खू', 'खे', 'खो'], // Shravana
  ['गा', 'गी', 'गू', 'गे'], // Dhanishta
  ['गो', 'सा', 'सी', 'सू'], // Shatabhisha
  ['से', 'सो', 'दा', 'दी'], // Purva Bhadrapada
  ['दू', 'थ', 'झ', 'ञ'], // Uttara Bhadrapada
  ['दे', 'दो', 'चा', 'ची'], // Revati
];

export const NAME_SYLLABLES_LATIN: readonly (readonly [string, string, string, string])[] = [
  ['Chu', 'Che', 'Cho', 'La'],
  ['Li', 'Lu', 'Le', 'Lo'],
  ['A', 'I', 'U', 'E'],
  ['O', 'Va', 'Vi', 'Vu'],
  ['Ve', 'Vo', 'Ka', 'Ki'],
  ['Ku', 'Gha', 'Na', 'Chha'],
  ['Ke', 'Ko', 'Ha', 'Hi'],
  ['Hu', 'He', 'Ho', 'Da'],
  ['Di', 'Du', 'De', 'Do'],
  ['Ma', 'Mi', 'Mu', 'Me'],
  ['Mo', 'Ta', 'Ti', 'Tu'],
  ['Te', 'To', 'Pa', 'Pi'],
  ['Pu', 'Sha', 'Na', 'Tha'],
  ['Pe', 'Po', 'Ra', 'Ri'],
  ['Ru', 'Re', 'Ro', 'Ta'],
  ['Ti', 'Tu', 'Te', 'To'],
  ['Na', 'Ni', 'Nu', 'Ne'],
  ['No', 'Ya', 'Yi', 'Yu'],
  ['Ye', 'Yo', 'Bha', 'Bhi'],
  ['Bhu', 'Dha', 'Pha', 'Dha'],
  ['Bhe', 'Bho', 'Ja', 'Ji'],
  ['Khi', 'Khu', 'Khe', 'Kho'],
  ['Ga', 'Gi', 'Gu', 'Ge'],
  ['Go', 'Sa', 'Si', 'Su'],
  ['Se', 'So', 'Da', 'Di'],
  ['Du', 'Tha', 'Jha', 'Na'],
  ['De', 'Do', 'Cha', 'Chi'],
];
