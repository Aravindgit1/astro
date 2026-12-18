'use client';
/**
 * Language and selected city, remembered in this browser only (localStorage).
 * Nothing leaves the device.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { City } from '@astro/data';
import type { MonthSystem } from '@astro/engine';
import { defaultMonthSystem, LANGS, translator, type Lang, type Translator } from '@astro/i18n';

export const DEFAULT_CITY: City = {
  name: 'New Delhi',
  region: 'Delhi',
  country: 'IN',
  countryName: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
  population: 0,
};

/** The user's own chart summary, kept only in this browser. */
export interface MyChart {
  name: string;
  /** Birth Moon sign 1–12 */
  moonSign: number;
  /** Birth nakshatra 1–27 */
  nakshatra: number;
}

interface Settings {
  /** Effective month system: the user's choice, else the language's regional default. */
  monthSystem: MonthSystem;
  setMonthSystem(m: MonthSystem): void;
  me: MyChart | null;
  setMe(m: MyChart | null): void;
  lang: Lang;
  setLang(l: Lang): void;
  city: City;
  setCity(c: City): void;
  tr: Translator;
}

const Ctx = createContext<Settings | null>(null);

function read<T>(key: string): T | undefined {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : undefined;
  } catch {
    return undefined;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: settings just won't persist */
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [city, setCityState] = useState<City>(DEFAULT_CITY);
  const [me, setMeState] = useState<MyChart | null>(null);
  const [monthChoice, setMonthChoice] = useState<MonthSystem | null>(null);

  useEffect(() => {
    const l = read<Lang>('astro.lang');
    if (l && LANGS.includes(l)) setLangState(l);
    const c = read<City>('astro.city');
    if (c && typeof c.latitude === 'number' && c.timezone) setCityState(c);
    const ms = read<MonthSystem>('astro.monthSystem');
    if (ms === 'amanta' || ms === 'purnimanta') setMonthChoice(ms);
    const m = read<MyChart>('astro.me');
    if (m && m.moonSign >= 1 && m.moonSign <= 12 && m.nakshatra >= 1 && m.nakshatra <= 27) setMeState(m);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    write('astro.lang', l);
  }, []);
  const setCity = useCallback((c: City) => {
    setCityState(c);
    write('astro.city', c);
  }, []);

  const setMe = useCallback((m: MyChart | null) => {
    setMeState(m);
    if (m) write('astro.me', m);
    else {
      try {
        localStorage.removeItem('astro.me');
      } catch {
        /* ignore */
      }
    }
  }, []);

  const setMonthSystem = useCallback((m: MonthSystem) => {
    setMonthChoice(m);
    write('astro.monthSystem', m);
  }, []);
  const monthSystem = monthChoice ?? defaultMonthSystem(lang);

  const value = useMemo(
    () => ({ lang, setLang, city, setCity, me, setMe, monthSystem, setMonthSystem, tr: translator(lang) }),
    [lang, setLang, city, setCity, me, setMe, monthSystem, setMonthSystem],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): Settings {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSettings outside SettingsProvider');
  return s;
}

/** Re-render every `ms` so "now" markers stay current. */
export function useNow(ms = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
