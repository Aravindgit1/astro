/**
 * Language and selected city, stored on the device (AsyncStorage). Nothing is uploaded.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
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

/** The user's own chart summary, kept only on this device. */
export interface MyChart {
  name: string;
  moonSign: number;
  nakshatra: number;
}

interface Settings {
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

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [city, setCityState] = useState<City>(DEFAULT_CITY);
  const [me, setMeState] = useState<MyChart | null>(null);
  const [monthChoice, setMonthChoice] = useState<MonthSystem | null>(null);

  useEffect(() => {
    AsyncStorage.multiGet(['astro.lang', 'astro.city', 'astro.me', 'astro.monthSystem'])
      .then(([[, l], [, c], [, m], [, ms]]) => {
        if (ms === 'amanta' || ms === 'purnimanta') setMonthChoice(ms);
        if (m) {
          const parsed = JSON.parse(m) as MyChart;
          if (parsed.moonSign >= 1 && parsed.moonSign <= 12 && parsed.nakshatra >= 1 && parsed.nakshatra <= 27) setMeState(parsed);
        }
        if (l && (LANGS as readonly string[]).includes(l)) setLangState(l as Lang);
        if (c) {
          const parsed = JSON.parse(c) as City;
          if (typeof parsed.latitude === 'number' && parsed.timezone) setCityState(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem('astro.lang', l).catch(() => {});
  }, []);
  const setCity = useCallback((c: City) => {
    setCityState(c);
    AsyncStorage.setItem('astro.city', JSON.stringify(c)).catch(() => {});
  }, []);

  const setMe = useCallback((m: MyChart | null) => {
    setMeState(m);
    (m ? AsyncStorage.setItem('astro.me', JSON.stringify(m)) : AsyncStorage.removeItem('astro.me')).catch(() => {});
  }, []);

  const setMonthSystem = useCallback((m: MonthSystem) => {
    setMonthChoice(m);
    AsyncStorage.setItem('astro.monthSystem', m).catch(() => {});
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

export function useNow(ms = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
