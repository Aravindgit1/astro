'use client';
import { useEffect, useState } from 'react';
import { currentDasha, personalTraits } from '@astro/engine';
import { BirthForm, emptyBirth, type BirthInput } from '@/components/BirthForm';
import { RASHIS, suggestNames, type BabyName } from '@astro/data';
import { defaultChartStyle } from '@astro/i18n';
import { Chart, ChartStyleToggle, type ChartStyle } from '@/components/Chart';
import { TraitsList } from '@/components/Favourable';
import { SensitivityCard } from '@/components/Sensitivity';
import { Term } from '@/components/Term';
import { useSettings } from '@/lib/settings';
import { dms, report, type Report } from '@/lib/report';

export default function KundliPage() {
  const { tr, lang } = useSettings();
  const [input, setInput] = useState<BirthInput>(emptyBirth);
  const [result, setResult] = useState<Report | null>(null);
  const [error, setError] = useState(false);
  const [style, setStyle] = useState<ChartStyle>('north');
  useEffect(() => setStyle(defaultChartStyle(lang)), [lang]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = report(input);
    setError(!r);
    setResult(r);
  };

  return (
    <>
      <h1>{tr.t('navKundli')}</h1>
      <p className="intro">{tr.t('introKundli')}</p>
      <form onSubmit={submit} className="stack">
        <BirthForm value={input} onChange={setInput} />
        <div className="row">
          <button className="btn" type="submit">
            {tr.t('calculate')}
          </button>
          {error && <span className="time-bad">{tr.t('fillAll')}</span>}
        </div>
      </form>
      {result && <KundliResult r={result} name={input.name} style={style} setStyle={setStyle} />}
    </>
  );
}

function KundliResult({ r, name, style, setStyle }: { r: Report; name: string; style: ChartStyle; setStyle(s: ChartStyle): void }) {
  const { tr, me, setMe } = useSettings();
  const moonPoint = r.kundli.planets[1];
  const mine = me?.moonSign === moonPoint.sign && me?.nakshatra === moonPoint.nakshatra;
  const traits = personalTraits(moonPoint.sign);
  const k = r.kundli;
  const tz = r.timezone;
  const now = new Date();
  const cur = currentDasha(r.dasha, now);
  const d1 = [{ id: 'Lagna', sign: k.lagna.sign }, ...k.planets.map((p) => ({ id: p.graha, sign: p.sign, retrograde: p.retrograde }))];
  const d9 = [{ id: 'Lagna', sign: k.lagna.navamsaSign }, ...k.planets.map((p) => ({ id: p.graha, sign: p.navamsaSign, retrograde: p.retrograde }))];
  const refKey = { lagna: 'refLagna', moon: 'refMoon', venus: 'refVenus' } as const;

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <section className="card">
        <dl className="kv">
          <Term k="lagna" x="xLagna" />
          <dd>
            {tr.n('rashi', k.lagna.signKey)} {dms(k.lagna.degreeInSign)} · {tr.n('nakshatra', k.lagna.nakshatraKey)} {tr.t('pada')} {k.lagna.pada}
          </dd>
          <Term k="moonSign" x="xMoonSign" />
          <dd>{tr.n('rashi', k.planets[1].signKey)} · {tr.n('nakshatra', k.planets[1].nakshatraKey)} {tr.t('pada')} {k.planets[1].pada}</dd>
          <dt>{tr.t('ayanamsa')}</dt>
          <dd>Lahiri {dms(k.ayanamsa)}</dd>
        </dl>
      </section>

      <NameLetters moon={moonPoint} />

      <SensitivityCard items={r.sensitivity} birth={k.utc} timezone={tz} />

      <section className="card">
        <h2>{tr.t('yourFavourable')}</h2>
        <p className="muted">
          {tr.t('byMoonLord', { lord: tr.n('graha', traits.lord) })}
        </p>
        <TraitsList traits={traits} showDay />
        <div className="row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
          {mine ? (
            <>
              <span className="time-good">{tr.t('savedAsMine')}</span>
              <button type="button" className="btn secondary" onClick={() => setMe(null)}>
                {tr.t('removeMine')}
              </button>
            </>
          ) : (
            <button type="button" className="btn secondary" onClick={() => setMe({ name, moonSign: moonPoint.sign, nakshatra: moonPoint.nakshatra })}>
              {tr.t('saveAsMine')}
            </button>
          )}
        </div>
        <p className="hint">{tr.t('traditionalNote')}</p>
      </section>

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <ChartStyleToggle style={style} onChange={setStyle} />
      </div>
      <div className="charts">
        <Chart title={tr.t('chart')} lagnaSign={k.lagna.sign} bodies={d1} style={style} />
        <Chart title={tr.t('navamsaChart')} lagnaSign={k.lagna.navamsaSign} bodies={d9} style={style} />
      </div>

      <section className="card">
        <h2>{tr.t('planets')}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{tr.t('planet')}</th>
                <th>{tr.t('sign')}</th>
                <th>{tr.t('degree')}</th>
                <th>{tr.t('nakshatra')}</th>
                <th>{tr.t('house')}</th>
                <th>{tr.t('navamsa')}</th>
              </tr>
            </thead>
            <tbody>
              {k.planets.map((p) => (
                <tr key={p.graha}>
                  <td>
                    {tr.n('graha', p.graha)}
                    {p.retrograde && p.graha !== 'Rahu' && p.graha !== 'Ketu' && <span className="tag">{tr.t('retrogradeLong')}</span>}
                  </td>
                  <td>{tr.n('rashi', p.signKey)}</td>
                  <td>{dms(p.degreeInSign)}</td>
                  <td>
                    {tr.n('nakshatra', p.nakshatraKey)} ({p.pada})
                  </td>
                  <td>{p.house}</td>
                  <td>{tr.n('rashi', RASHIS[p.navamsaSign - 1])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>{tr.t('manglik')}</h2>
        <p className="hint">{tr.t('xManglik')}</p>
        <p>
          <strong className={r.manglik.manglik ? 'time-bad' : 'time-good'}>{tr.t(r.manglik.manglik ? 'manglikYes' : 'manglikNo')}</strong>
        </p>
        <ul>
          {r.manglik.checks.map((c) => (
            <li key={c.from}>
              {tr.t('marsInHouse', { house: c.marsHouse, ref: tr.t(refKey[c.from]) })} — {tr.t(c.manglik ? 'manglikYes' : 'manglikNo')}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>{tr.t('dasha')}</h2>
        <p className="hint">{tr.t('xDasha')}</p>
        <p className="muted">
          {tr.t('balanceAtBirth')}: {tr.n('graha', r.dasha.birthLord)} {r.dasha.balanceYears.toFixed(2)} {tr.t('years')}
          {cur && (
            <>
              {' · '}
              {tr.t('current')}: {tr.n('graha', cur.mahadasha.lord)} / {tr.n('graha', cur.antardasha.lord)}
            </>
          )}
        </p>
        {r.dasha.mahadashas.map((md) => {
          const active = md.start <= now && now < md.end;
          return (
            <details key={md.start.getTime()} open={active}>
              <summary>
                <strong>{tr.n('graha', md.lord)}</strong> {tr.shortDate(md.start, tz)} – {tr.shortDate(md.end, tz)}
                {active && <span className="tag">{tr.t('current')}</span>}
              </summary>
              <div className="table-wrap">
                <table>
                  <tbody>
                    {md.antardashas.map((ad) => (
                      <tr key={ad.start.getTime()} className={ad.start <= now && now < ad.end ? 'now' : ''}>
                        <td>
                          {tr.n('graha', md.lord)} / {tr.n('graha', ad.lord)}
                        </td>
                        <td>
                          {tr.shortDate(ad.start, tz)} – {tr.shortDate(ad.end, tz)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          );
        })}
      </section>
    </div>
  );
}

function NameIdeas({ moon, nakshatra }: { moon: { nakshatra: number; pada: number }; nakshatra: string }) {
  const { tr } = useSettings();
  const s = suggestNames(moon.nakshatra, moon.pada);
  if (s.boy.length + s.girl.length === 0) return <p className="hint">{tr.t('namesNote')}</p>;
  // meanings are written in English only, so they are shown to English readers
  const item = ([deva, latin, meaning]: BabyName) => (
    <li key={deva}>
      {tr.script(deva, latin)}
      {tr.lang === 'en' && <span className="muted"> · {meaning}</span>}
    </li>
  );
  return (
    <>
      <h3>{tr.t('nameIdeas')}</h3>
      {s.fromOtherSounds && (
        <p className="hint">{tr.t('noNamesForSound', { syllable: tr.syllable(moon.nakshatra, moon.pada), nakshatra })}</p>
      )}
      <div className="grid two names">
        {(['boy', 'girl'] as const).map((g) =>
          s[g].length ? (
            <div key={g}>
              <strong>{tr.t(g === 'boy' ? 'boys' : 'girls')}</strong>
              <ul>{s[g].map(item)}</ul>
            </div>
          ) : null,
        )}
      </div>
      <p className="hint">{tr.t('namesNote')}</p>
    </>
  );
}

/** Traditional first sound for a newborn's name, from the Moon's nakshatra and pada. */
function NameLetters({ moon }: { moon: { nakshatra: number; nakshatraKey: string; pada: number } }) {
  const { tr } = useSettings();
  const nakshatra = tr.n('nakshatra', moon.nakshatraKey);
  const others = [1, 2, 3, 4].filter((p) => p !== moon.pada).map((p) => tr.syllable(moon.nakshatra, p));
  return (
    <section className="card">
      <h2>{tr.t('nameLetters')}</h2>
      <p className="hint">{tr.t('nameLettersIntro', { nakshatra, pada: moon.pada })}</p>
      <dl className="kv">
        <dt>{tr.t('nameMain')}</dt>
        <dd className="syllable">{tr.syllable(moon.nakshatra, moon.pada)}</dd>
        <dt>{tr.t('nameOthers', { nakshatra })}</dt>
        <dd>{others.join(' · ')}</dd>
      </dl>
      <NameIdeas moon={moon} nakshatra={nakshatra} />
      <p className="hint">{tr.t('nameTimeNote', { section: tr.t('sensitivity') })}</p>
    </section>
  );
}
