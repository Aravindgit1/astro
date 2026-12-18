'use client';
import { useId } from 'react';
import type { City } from '@astro/data';
import { CityPicker } from './CityPicker';
import { useSettings } from '@/lib/settings';

export interface BirthInput {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  city: City | null;
}

export const emptyBirth = (): BirthInput => ({ name: '', date: '', time: '', city: null });

export function BirthForm({ value, onChange, title }: { value: BirthInput; onChange(v: BirthInput): void; title?: string }) {
  const { tr } = useSettings();
  const id = useId();
  const set = (patch: Partial<BirthInput>) => onChange({ ...value, ...patch });
  return (
    <fieldset className="card form-grid" style={{ margin: 0 }}>
      {title && <h2 className="full">{title}</h2>}
      <div className="field full">
        <label htmlFor={`${id}-name`}>{tr.t('name')}</label>
        <input id={`${id}-name`} type="text" value={value.name} onChange={(e) => set({ name: e.target.value })} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor={`${id}-date`}>{tr.t('birthDate')}</label>
        <input id={`${id}-date`} type="date" min="1900-01-01" max="2100-12-31" value={value.date} onChange={(e) => set({ date: e.target.value })} required />
      </div>
      <div className="field">
        <label htmlFor={`${id}-time`}>{tr.t('birthTime')}</label>
        <input id={`${id}-time`} type="time" step={60} value={value.time} onChange={(e) => set({ time: e.target.value })} required />
      </div>
      <div className="full">
        <CityPicker label={tr.t('birthPlace')} value={value.city} onChange={(city) => set({ city })} />
      </div>
    </fieldset>
  );
}
