'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { cityLabel, loadCities, type City, type CityIndex } from '@astro/data';
import { useSettings } from '@/lib/settings';

interface Props {
  value: City | null;
  onChange(c: City): void;
  label?: string;
  /** Show the "use my location" button. */
  locate?: boolean;
}

export function CityPicker({ value, onChange, label, locate = false }: Props) {
  const { tr } = useSettings();
  const id = useId();
  const [index, setIndex] = useState<CityIndex | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !index) loadCities().then(setIndex);
  }, [open, index]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const results = index && query ? index.search(query, 8) : [];

  const choose = (c: City) => {
    onChange(c);
    setQuery('');
    setOpen(false);
  };

  const useLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const idx = index ?? (await loadCities());
        setIndex(idx);
        const near = idx.nearest(pos.coords.latitude, pos.coords.longitude);
        // keep the exact coordinates but borrow the nearest city's name and zone
        if (near)
          onChange({ ...near, latitude: +pos.coords.latitude.toFixed(4), longitude: +pos.coords.longitude.toFixed(4) });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 15_000, maximumAge: 600_000 },
    );
  };

  return (
    <div className="field city-picker" ref={boxRef}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className="row">
        <div className="combo">
          <input
            id={id}
            type="search"
            role="combobox"
            aria-expanded={open && results.length > 0}
            aria-controls={`${id}-list`}
            autoComplete="off"
            placeholder={value ? cityLabel(value) : tr.t('searchCity')}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              else if (e.key === 'Enter' && results[active]) { e.preventDefault(); choose(results[active]); }
              else if (e.key === 'Escape') setOpen(false);
            }}
          />
          {open && query && (
            <ul className="combo-list" id={`${id}-list`} role="listbox">
              {!index && <li className="muted">{tr.t('loading')}</li>}
              {results.map((c, i) => (
                <li
                  key={`${c.name}-${c.latitude}-${c.longitude}`}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'active' : ''}
                  onMouseDown={(e) => { e.preventDefault(); choose(c); }}
                  onMouseEnter={() => setActive(i)}
                >
                  <strong>{c.name}</strong> <span className="muted">{[c.region, c.countryName].filter(Boolean).join(', ')}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {locate && (
          <button type="button" className="btn secondary" onClick={useLocation} disabled={locating}>
            {locating ? tr.t('locating') : tr.t('useMyLocation')}
          </button>
        )}
      </div>
      {value && (
        <div className="hint">
          {cityLabel(value)} · {value.latitude.toFixed(2)}°, {value.longitude.toFixed(2)}° · {value.timezone}
        </div>
      )}
    </div>
  );
}
