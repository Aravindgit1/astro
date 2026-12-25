import { describe, expect, it } from 'vitest';
import { contactEmail, mailtoLink, wrongTimeReport } from '../src';

describe('contact links', () => {
  it('builds a valid mailto with encoded subject and body', () => {
    const url = mailtoLink('Hi & bye', 'line 1\nline 2');
    expect(url.startsWith(`mailto:${contactEmail()}?`)).toBe(true);
    const q = new URLSearchParams(url.split('?')[1]);
    expect(q.get('subject')).toBe('Hi & bye');
    expect(q.get('body')).toBe('line 1\nline 2');
  });

  it('pre-fills the wrong-time report with date, city and version', () => {
    const url = wrongTimeReport({ date: '2026-12-25', city: 'Hyderabad, Telangana, India', platform: 'Website', version: '0.1.0' });
    const body = new URLSearchParams(url.split('?')[1]).get('body')!;
    expect(body).toContain('Date: 2026-12-25');
    expect(body).toContain('City: Hyderabad, Telangana, India');
    expect(body).toContain('Website, version 0.1.0');
  });
});
