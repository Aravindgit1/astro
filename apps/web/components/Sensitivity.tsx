'use client';
import { NAKSHATRAS, RASHIS } from '@astro/data';
import type { SensitivityItem } from '@astro/engine';
import type { Translator, UiKey } from '@astro/i18n';
import { useSettings } from '@/lib/settings';

/** Margins below this are flagged: a slightly wrong birth time would change the result. */
const SENSITIVE_MS = 10 * 60_000;

const LABEL: Record<SensitivityItem['factor'], [UiKey, UiKey]> = {
  lagna: ['lagna', 'lagnaAffects'],
  navamsaLagna: ['navamsaLagna', 'navamsaAffects'],
  moonSign: ['moonSign', 'moonSignAffects'],
  moonNakshatra: ['moonNakshatra', 'moonNakshatraAffects'],
  moonPada: ['moonPada', 'moonPadaAffects'],
};

export function duration(ms: number | null, tr: Translator): string {
  if (ms === null) return tr.t('beyondRange');
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `${min} ${tr.t('minutes')}`;
  const h = Math.floor(min / 60);
  return `${h} ${tr.t('hours')} ${String(min % 60).padStart(2, '0')} ${tr.t('minutes')}`;
}

function valueText(item: SensitivityItem, tr: Translator): string {
  switch (item.factor) {
    case 'lagna':
    case 'navamsaLagna':
    case 'moonSign':
      return tr.n('rashi', RASHIS[item.value - 1]);
    case 'moonNakshatra':
      return tr.n('nakshatra', NAKSHATRAS[item.value - 1]);
    case 'moonPada':
      return `${tr.t('pada')} ${item.value}`;
  }
}

export function SensitivityCard({ items, birth, timezone }: { items: SensitivityItem[]; birth: Date; timezone: string }) {
  const { tr } = useSettings();
  return (
    <section className="card">
      <h2>{tr.t('sensitivity')}</h2>
      <p className="muted">{tr.t('sensitivityIntro')}</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{tr.t('factor')}</th>
              <th>{tr.t('value')}</th>
              <th>{tr.t('validRange')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const before = it.from ? birth.getTime() - it.from.getTime() : null;
              const after = it.to ? it.to.getTime() - birth.getTime() : null;
              const sensitive = Math.min(before ?? Infinity, after ?? Infinity) < SENSITIVE_MS;
              const [label, affects] = LABEL[it.factor];
              return (
                <tr key={it.factor}>
                  <td>
                    {tr.t(label)}
                    <div className="hint" style={{ marginTop: 0, whiteSpace: 'normal' }}>{tr.t(affects)}</div>
                  </td>
                  <td>
                    {valueText(it, tr)}
                    {sensitive && <span className="q bad" style={{ marginLeft: 6 }}>{tr.t('sensitive')}</span>}
                  </td>
                  <td className="sens-range">
                    {it.from ? tr.time(it.from, timezone, birth) : '…'} – {it.to ? tr.time(it.to, timezone, birth) : '…'}
                    <div className="hint" style={{ marginTop: 0 }}>
                      {tr.t('margin', { before: duration(before, tr), after: duration(after, tr) })}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
