'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { APP, SHARE_URL, contactEmail, mailtoLink, wrongTimeReport } from '@astro/data';
import { useSettings } from '@/lib/settings';

/**
 * The contact address as a mailto link. It is put together in the browser after the page
 * loads, so it is not in the static HTML that spam bots read.
 */
export function ContactEmail() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => setEmail(contactEmail()), []);
  if (!email) return <span className="hint">(email address loads with the page)</span>;
  return <a href={mailtoLink(`${APP.name}`)}>{email}</a>;
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Contact, report, share, legal links and version, for the About page. */
export function ContactCard() {
  const { tr, city } = useSettings();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const text = `${tr.t('shareText')} ${APP.name}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: APP.name, text, url: SHARE_URL });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${SHARE_URL}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // the person closed the share sheet, or the clipboard is blocked: nothing to do
    }
  };

  const report = () => {
    window.location.href = wrongTimeReport({
      date: today(),
      city: `${city.name}, ${city.region ? `${city.region}, ` : ''}${city.countryName}`,
      platform: 'Website',
      version: APP.version,
    });
  };

  return (
    <section className="card" id="contact">
      <h2>{tr.t('contact')}</h2>
      <p>{tr.t('contactText')}</p>
      <p>
        <ContactEmail />
      </p>
      <div className="contact-actions">
        <button type="button" className="btn" onClick={() => (window.location.href = mailtoLink(APP.name))}>
          {tr.t('emailUs')}
        </button>
        <button type="button" className="btn secondary" onClick={report}>
          {tr.t('reportWrongTime')}
        </button>
        <button type="button" className="btn secondary" onClick={share}>
          {copied ? tr.t('linkCopied') : tr.t('shareApp')}
        </button>
      </div>
      <p className="hint">
        <Link href="/privacy/">{tr.t('privacyPolicy')}</Link> · <Link href="/terms/">{tr.t('terms')}</Link> · {tr.t('version')}{' '}
        {APP.version} · {APP.developer}
      </p>
    </section>
  );
}
