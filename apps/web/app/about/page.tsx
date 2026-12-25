'use client';
import { ContactCard } from '@/components/Contact';
import { useSettings } from '@/lib/settings';

const CREDITS = [
  { name: 'Astronomy Engine v2.1.19', author: 'Don Cross', licence: 'MIT', url: 'https://github.com/cosinekitty/astronomy' },
  { name: 'GeoNames city data', author: 'GeoNames.org', licence: 'CC BY 4.0', url: 'https://www.geonames.org/' },
  { name: 'Noto Sans, Noto Sans Devanagari, Telugu, Tamil and Malayalam', author: 'Google', licence: 'SIL OFL 1.1', url: 'https://fonts.google.com/noto' },
];

export default function AboutPage() {
  const { tr } = useSettings();
  return (
    <div className="prose">
      <h1>{tr.t('about')}</h1>
      <p>{tr.t('aboutText')}</p>
      <p>{tr.t('privacy')}</p>
      <ContactCard />
      <h2 id="attributions">{tr.t('attributions')}</h2>
      <div className="table-wrap card">
        <table>
          <thead>
            <tr>
              <th>{tr.t('source')}</th>
              <th>{tr.t('licence')}</th>
            </tr>
          </thead>
          <tbody>
            {CREDITS.map((c) => (
              <tr key={c.name}>
                <td>
                  <a href={c.url} rel="noopener noreferrer">{c.name}</a> — {c.author}
                </td>
                <td>{c.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        City names, coordinates and time zones are from GeoNames (geonames.org), licensed under Creative Commons Attribution 4.0.
      </p>
    </div>
  );
}
