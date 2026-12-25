/**
 * Public address of the deployed site, used for canonical links, the sitemap and
 * social previews. Set NEXT_PUBLIC_SITE_URL at build time to override (e.g. a custom domain).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dhruvpanchang.pages.dev').replace(/\/$/, '');

export const SITE_NAME = 'Dhruv Panchang';

/** Pages listed in the sitemap, with their search titles and descriptions. */
export const PAGES = {
  '/': {
    title: 'Today’s Panchang — Tithi, Nakshatra, Rahu Kaal, Sunrise',
    description:
      'Free daily Panchang for any city: Tithi, Nakshatra, Yoga, Karana with end times, sunrise, moonrise, Rahu Kaal, Yamaganda, Abhijit, Durmuhurtam, Amrit Kaal and Varjyam. In English, Hindi, Telugu, Tamil and Malayalam.',
  },
  '/choghadiya/': {
    title: 'Choghadiya & Hora Today — Shubh, Labh, Amrit Timings',
    description:
      'Today’s day and night Choghadiya (Amrit, Shubh, Labh, Chal, Kaal, Rog, Udveg) and planetary Hora for your city, from local sunrise and sunset.',
  },
  '/kundli/': {
    title: 'Free Kundli (Birth Chart) — Lagna, Navamsa, Dasha, Manglik',
    description:
      'Make a free Vedic Kundli: Lagna, planets in signs and houses, Navamsa (D9), Vimshottari Dasha, Manglik dosha and your Namakshara (baby-name sound). Calculated in your browser.',
  },
  '/matching/': {
    title: 'Kundli Matching — Ashtakoot 36 Guna Milan',
    description:
      'Free horoscope matching for marriage: Ashtakoot Guna Milan out of 36 with Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi, plus Nadi and Bhakoot dosha.',
  },
  '/about/': {
    title: 'About — How Dhruv Panchang Calculates',
    description: 'How the Panchang, Choghadiya and Kundli are calculated (Lahiri ayanamsa, Drik method) and checked against reference panchangs.',
  },
  '/privacy/': {
    title: 'Privacy policy',
    description: 'Dhruv Panchang collects no personal data: every calculation runs on your device, with no accounts, ads or tracking.',
  },
  '/terms/': {
    title: 'Terms & disclaimer',
    description: 'Terms of use and disclaimer for Dhruv Panchang: free calculated timings, not professional advice.',
  },
} as const;
