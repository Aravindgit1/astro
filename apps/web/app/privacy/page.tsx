import type { Metadata } from 'next';
import Link from 'next/link';
import { APP } from '@astro/data';
import { ContactEmail } from '@/components/Contact';
import { PAGES } from '@/lib/site';

const page = PAGES['/privacy/'];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: '/privacy/' },
};

const UPDATED = '25 December 2026';

export default function PrivacyPage() {
  return (
    <div className="prose">
      <h1>Privacy policy</h1>
      <p className="hint">Last updated {UPDATED}. Applies to the {APP.name} website ({APP.website}) and Android app.</p>

      <h2>In short</h2>
      <p>
        {APP.name} does not collect, store or sell any personal information. Every calculation runs on your own device. There are
        no accounts, no ads, no analytics and no tracking.
      </p>

      <h2>What stays on your device</h2>
      <p>To remember your choices between visits, the website (in your browser&apos;s local storage) and the app (in its own storage on your phone) keep:</p>
      <ul>
        <li>your language, the city you picked, and calendar and chart-style preferences;</li>
        <li>
          only if you choose to save it: a short summary of your own chart (the name you type, your Moon sign and nakshatra), used
          for personal Tarabala and Chandrabala.
        </li>
      </ul>
      <p>
        Birth details you enter for a Kundli or for matching are used for the calculation on your device and are not sent anywhere.
        You can remove everything by clearing this site&apos;s data in your browser, or by clearing the app&apos;s storage or
        uninstalling it.
      </p>

      <h2>Location</h2>
      <p>
        If you tap &quot;use my location&quot;, your browser or phone asks for permission. Your approximate position is used once,
        on the device, to choose the nearest city from a built-in list. It is not stored or sent anywhere. The app asks only for
        approximate (coarse) location, never precise location.
      </p>

      <h2>Hosting</h2>
      <p>
        The website is served by Cloudflare Pages. Like any web host, Cloudflare handles basic technical data (such as your IP
        address) to deliver pages and protect against abuse; see{' '}
        <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer">
          Cloudflare&apos;s privacy policy
        </a>
        . We do not receive or keep any of it. The Android app makes no network requests for its calculations and works offline.
        Fonts are served from this site, so your browser does not contact font providers.
      </p>

      <h2>Email</h2>
      <p>
        If you email us, we receive your email address and what you write, and use it only to reply. We do not add you to any list.
      </p>

      <h2>Children</h2>
      <p>{APP.name} is a general-audience calendar and is not directed at children. It collects no information from anyone.</p>

      <h2>Changes</h2>
      <p>If this policy changes, the new version will be posted on this page with a new date.</p>

      <h2>Contact</h2>
      <p>
        {APP.developer}: <ContactEmail />
      </p>
      <p>
        See also the <Link href="/terms/">terms &amp; disclaimer</Link>.
      </p>
    </div>
  );
}
