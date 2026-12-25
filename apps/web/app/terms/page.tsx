import type { Metadata } from 'next';
import Link from 'next/link';
import { APP } from '@astro/data';
import { ContactEmail } from '@/components/Contact';
import { PAGES } from '@/lib/site';

const page = PAGES['/terms/'];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: '/terms/' },
};

const UPDATED = '25 December 2026';

export default function TermsPage() {
  return (
    <div className="prose">
      <h1>Terms &amp; disclaimer</h1>
      <p className="hint">Last updated {UPDATED}.</p>

      <h2>Free to use</h2>
      <p>
        {APP.name} (the website and the Android app) is free for personal use. There are no fees, subscriptions or ads.
      </p>

      <h2>Calculated times</h2>
      <p>
        Panchang timings, Choghadiya, Kundli and matching results are calculated astronomically (Drik method, Lahiri ayanamsa) for
        the place you choose. We check them against reference panchangs, but small differences of a minute or two are normal, and
        different traditions and printed panchangs follow different rules, especially for festival dates, Varjyam, Amrit Kaal and
        matching tables.
      </p>

      <h2>Not professional advice</h2>
      <p>
        {APP.name} is a calendar and a learning aid. It is not religious, medical, financial, legal or marriage advice. For important
        decisions such as a wedding date or a muhurat for a ceremony, please consult a qualified priest or astrologer.
      </p>

      <h2>No warranty</h2>
      <p>
        The service is provided &quot;as is&quot;, without warranty of any kind. To the extent the law allows, the {APP.developer} is
        not liable for any loss arising from use of, or reliance on, its results.
      </p>

      <h2>Fair use</h2>
      <p>Please do not copy the site wholesale, resell it, or use automated tools that overload it.</p>

      <h2>Credits</h2>
      <p>
        {APP.name} uses open data and software, credited on the <Link href="/about/#attributions">About page</Link>, including
        city data from GeoNames (CC BY 4.0) and Astronomy Engine (MIT licence).
      </p>

      <h2>Contact</h2>
      <p>
        Found a time that looks wrong, or have a question? Write to <ContactEmail />. See also the{' '}
        <Link href="/privacy/">privacy policy</Link>.
      </p>
    </div>
  );
}
