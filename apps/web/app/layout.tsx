import type { Metadata, Viewport } from 'next';
import { Noto_Sans, Noto_Sans_Devanagari, Noto_Sans_Malayalam, Noto_Sans_Tamil, Noto_Sans_Telugu } from 'next/font/google';
import { Shell } from '@/components/Shell';
import { PAGES, SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

// next/font downloads these at build time and serves them from this site:
// visitors' browsers never contact Google.
const latin = Noto_Sans({ subsets: ['latin'], variable: '--font-latin', display: 'swap' });
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-deva', display: 'swap' });
const telugu = Noto_Sans_Telugu({ subsets: ['telugu'], variable: '--font-telugu', display: 'swap' });
const tamil = Noto_Sans_Tamil({ subsets: ['tamil'], variable: '--font-tamil', display: 'swap' });
const malayalam = Noto_Sans_Malayalam({ subsets: ['malayalam'], variable: '--font-malayalam', display: 'swap' });

const home = PAGES['/'];
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${home.title} | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: home.description,
  applicationName: SITE_NAME,
  keywords: [
    'panchang', 'today panchang', 'tithi today', 'nakshatra today', 'rahu kaal today', 'choghadiya', 'hora',
    'kundli', 'free kundli', 'kundli matching', 'guna milan', 'muhurat', 'amrit kaal', 'varjyam', 'durmuhurtam',
    'panchangam', 'telugu panchangam', 'tamil panchangam', 'hindi panchang',
  ],
  icons: { icon: '/favicon.svg' },
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: SITE_NAME, url: '/', title: home.title, description: home.description, locale: 'en_IN' },
  twitter: { card: 'summary', title: home.title, description: home.description },
  robots: { index: true, follow: true },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

/** Structured data so search engines know this is a free web app. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description: home.description,
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Any',
  inLanguage: ['en', 'hi', 'te', 'ta', 'ml'],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf7f0' },
    { media: '(prefers-color-scheme: dark)', color: '#17130f' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${latin.variable} ${deva.variable} ${telugu.variable} ${tamil.variable} ${malayalam.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
