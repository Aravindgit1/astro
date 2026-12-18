'use client';
import { addDays, type CivilDate } from '@astro/engine';
import { useSettings } from '@/lib/settings';
import { fromIso, toIso, todayIn } from '@/lib/dates';

export function DateBar({ date, onChange }: { date: CivilDate; onChange(d: CivilDate): void }) {
  const { tr, city } = useSettings();
  return (
    <div className="date-bar">
      <button type="button" className="btn icon" aria-label={tr.t('prevDay')} onClick={() => onChange(addDays(date, -1))}>
        ‹
      </button>
      <input
        type="date"
        aria-label={tr.t('date')}
        value={toIso(date)}
        min="1900-01-01"
        max="2100-12-31"
        onChange={(e) => {
          const d = fromIso(e.target.value);
          if (d) onChange(d);
        }}
      />
      <button type="button" className="btn icon" aria-label={tr.t('nextDay')} onClick={() => onChange(addDays(date, 1))}>
        ›
      </button>
      <button type="button" className="btn secondary" onClick={() => onChange(todayIn(city.timezone))}>
        {tr.t('today')}
      </button>
    </div>
  );
}
