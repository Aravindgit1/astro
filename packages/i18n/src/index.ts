import { en, type Strings, type Translation } from './en';
import { hi } from './hi';
import { te } from './te';
import { ta } from './ta';
import { ml } from './ml';
import { NAME_SYLLABLES_DEVA, NAME_SYLLABLES_LATIN } from '@astro/data';

export { en, hi, te, ta, ml };
export type { Strings, Translation };

export const LANGS = ['en', 'hi', 'te', 'ta', 'ml'] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', hi: 'हिन्दी', te: 'తెలుగు', ta: 'தமிழ்', ml: 'മലയാളം' };
const LOCALES: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN' };

/** Regional defaults; the user can override the month system and chart style. */
export const defaultMonthSystem = (lang: Lang): 'amanta' | 'purnimanta' => (lang === 'hi' ? 'purnimanta' : 'amanta');
export const defaultChartStyle = (lang: Lang): 'north' | 'south' => (lang === 'en' || lang === 'hi' ? 'north' : 'south');
/** Solar calendar shown for the language, if any. */
export const solarCalendarOf = (lang: Lang): 'tamil' | 'malayalam' | null =>
  lang === 'ta' ? 'tamil' : lang === 'ml' ? 'malayalam' : null;

const TABLES: Record<Lang, Translation> = { en, hi, te, ta, ml };

export type Table = Exclude<keyof Strings, 'ui'>;
export type UiKey = keyof Strings['ui'];

export interface Translator {
  lang: Lang;
  /** UI string, with {placeholders} filled from `vars`. */
  t(key: UiKey, vars?: Record<string, string | number>): string;
  /** Name from a table (tithi, nakshatra, …) by its engine key. Falls back to the key. */
  n(table: Table, key: string): string;
  /** Wall-clock time "06:31" in `timezone`; prefixes the date when it falls on another day than `refDay`. */
  time(date: Date | null, timezone: string, refDay?: Date): string;
  /** Long date, e.g. "Wed, 2 Dec 2026". */
  date(date: Date, timezone: string): string;
  /** Short date, e.g. "2 Dec 2026". */
  shortDate(date: Date, timezone: string): string;
  /** Name syllable (Namakshara) for a nakshatra 1–27 and pada 1–4, in the reader's script. */
  syllable(nakshatra: number, pada: number): string;
  /** A word given in Devanagari and Latin, in the reader's script (Latin for English and Tamil). */
  script(deva: string, latin: string): string;
}

/**
 * Telugu and Malayalam share Devanagari's code-point layout for the letters in the
 * syllable table, so a fixed offset converts them. Tamil has no letters for many of
 * these sounds (gha, bha, dha, …), so Tamil readers get the Latin form.
 */
const SCRIPT_OFFSET: Partial<Record<Lang, number>> = { te: 0x0c00 - 0x0900, ml: 0x0d00 - 0x0900 };
const fromDeva = (text: string, offset: number) =>
  [...text].map((c) => {
    const cp = c.codePointAt(0)!;
    return cp >= 0x0900 && cp <= 0x097f ? String.fromCodePoint(cp + offset) : c;
  }).join('');

export function nameSyllable(lang: Lang, nakshatra: number, pada: number): string {
  const deva = NAME_SYLLABLES_DEVA[nakshatra - 1]![pada - 1]!;
  const latin = NAME_SYLLABLES_LATIN[nakshatra - 1]![pada - 1]!;
  // Latin alone cannot tell ट from त, so English also shows the Devanagari
  return lang === 'en' ? `${latin} (${deva})` : inScript(lang, deva, latin);
}

export function inScript(lang: Lang, deva: string, latin: string): string {
  if (lang === 'hi') return deva;
  const offset = SCRIPT_OFFSET[lang];
  return offset === undefined ? latin : fromDeva(deva, offset);
}

export function translator(lang: Lang): Translator {
  const s = TABLES[lang];
  const locale = LOCALES[lang];
  const timeFmt = new Map<string, Intl.DateTimeFormat>();
  const dayKey = (d: Date, tz: string) => d.toLocaleDateString('en-CA', { timeZone: tz });
  return {
    lang,
    t(key, vars) {
      let out = s.ui[key] ?? en.ui[key];
      if (vars) for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
      return out;
    },
    n(table, key) {
      return (s[table] as Record<string, string>)[key] ?? key;
    },
    time(date, timezone, refDay) {
      if (!date) return '—';
      let f = timeFmt.get(timezone);
      if (!f) {
        f = new Intl.DateTimeFormat(locale, { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
        timeFmt.set(timezone, f);
      }
      const hm = f.format(date);
      if (refDay && dayKey(date, timezone) !== dayKey(refDay, timezone)) {
        const d = new Intl.DateTimeFormat(locale, { timeZone: timezone, day: 'numeric', month: 'short' }).format(date);
        return `${d}, ${hm}`;
      }
      return hm;
    },
    date(date, timezone) {
      return new Intl.DateTimeFormat(locale, { timeZone: timezone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(date);
    },
    syllable(nakshatra, pada) {
      return nameSyllable(lang, nakshatra, pada);
    },
    script(deva, latin) {
      return inScript(lang, deva, latin);
    },
    shortDate(date, timezone) {
      return new Intl.DateTimeFormat(locale, { timeZone: timezone, day: 'numeric', month: 'short', year: 'numeric' }).format(date);
    },
  };
}
