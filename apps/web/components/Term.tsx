'use client';
import type { UiKey } from '@astro/i18n';
import { useSettings } from '@/lib/settings';

/** A `<dt>` with the traditional term and, under it, what it means in plain words. */
export function Term({ k, x }: { k: UiKey; x: UiKey }) {
  const { tr } = useSettings();
  return (
    <dt>
      {tr.t(k)}
      <span className="explain">{tr.t(x)}</span>
    </dt>
  );
}
