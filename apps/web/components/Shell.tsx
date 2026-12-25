'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { LANG_NAMES, LANGS, type Lang, type UiKey } from '@astro/i18n';
import { SettingsProvider, useSettings } from '@/lib/settings';

/** Route, its traditional name, and a plain subtitle for people who do not know the term. */
const NAV: [string, UiKey, UiKey?][] = [
  ['/', 'navPanchang', 'navPanchangSub'],
  ['/choghadiya/', 'navChoghadiya', 'navChoghadiyaSub'],
  ['/kundli/', 'navKundli', 'navKundliSub'],
  ['/matching/', 'navMatching', 'navMatchingSub'],
  ['/about/', 'navAbout'],
];

function Header() {
  const { tr, lang, setLang } = useSettings();
  const path = usePathname();
  const norm = (p: string) => (p.endsWith('/') ? p : p + '/');
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand">
          <span aria-hidden>☀</span> {tr.t('appName')}
        </Link>
        <select aria-label={tr.t('language')} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {LANG_NAMES[l]}
            </option>
          ))}
        </select>
      </div>
      <nav className="wrap nav" aria-label="Main">
        {NAV.map(([href, key, sub]) => (
          <Link key={href} href={href} className={norm(path) === href ? 'active' : ''}>
            {tr.t(key)}
            {sub && <span className="sub">{tr.t(sub)}</span>}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function Footer() {
  const { tr } = useSettings();
  return (
    <footer className="site-footer wrap">
      <p>{tr.t('privacy')}</p>
      <p>
        <Link href="/privacy/">{tr.t('privacyPolicy')}</Link> · <Link href="/terms/">{tr.t('terms')}</Link> ·{' '}
        <Link href="/about/#contact">{tr.t('contact')}</Link> · <Link href="/about/#attributions">{tr.t('attributions')}</Link>
      </p>
      <p>City data © GeoNames (CC BY 4.0)</p>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <Header />
      <main className="wrap">{children}</main>
      <Footer />
    </SettingsProvider>
  );
}
