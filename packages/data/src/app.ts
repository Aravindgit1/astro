/**
 * Public facts about the app, shared by the website and the Android app:
 * name, developer, website and contact address.
 */
export const APP = {
  name: 'Dhruv Panchang',
  developer: 'Dhruv Panchang team',
  website: 'https://dhruvpanchang.pages.dev',
  /** Shown on the website; the Android app reads its own version from app.json. */
  version: '0.1.1',
} as const;

// Kept in two parts and joined only when used, so the address never appears
// whole in the page source (cuts down on spam harvesting).
const EMAIL_USER = 'workscreative560';
const EMAIL_DOMAIN = 'gmail.com';

export function contactEmail(): string {
  return `${EMAIL_USER}@${EMAIL_DOMAIN}`;
}

/** mailto: link with an optional subject and body, safely encoded. */
export function mailtoLink(subject?: string, body?: string): string {
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join('&');
  return `mailto:${contactEmail()}${q ? `?${q}` : ''}`;
}

/** Pre-filled email for reporting a time that differs from a reference panchang. */
export function wrongTimeReport(info: { date: string; city: string; platform: string; version: string }): string {
  return mailtoLink(
    `${APP.name}: wrong time report`,
    [
      `Date: ${info.date}`,
      `City: ${info.city}`,
      'Which item looks wrong (e.g. sunrise, Tithi end, Rahu Kaal): ',
      'Time shown in the app: ',
      'Time in your reference (e.g. Drik Panchang or a printed panchang): ',
      '',
      `${info.platform}, version ${info.version}`,
    ].join('\n'),
  );
}

/** Text used by the "Share this app" button. */
export const SHARE_URL = APP.website;
