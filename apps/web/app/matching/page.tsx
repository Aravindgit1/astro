'use client';
import { useState } from 'react';
import { ashtakoot, type MatchResult } from '@astro/engine';
import type { Table } from '@astro/i18n';
import { BirthForm, emptyBirth, type BirthInput } from '@/components/BirthForm';
import { useSettings } from '@/lib/settings';
import { report, type Report } from '@/lib/report';

/** Which name table each koota's attributes come from (Tara shows a number). */
const ATTR_TABLE: Record<string, Table | null> = {
  Varna: 'varna', Vashya: 'vashya', Tara: null, Yoni: 'yoni', GrahaMaitri: 'graha', Gana: 'gana', Bhakoot: 'rashi', Nadi: 'nadi',
};

export default function MatchingPage() {
  const { tr } = useSettings();
  const [boy, setBoy] = useState<BirthInput>(emptyBirth);
  const [girl, setGirl] = useState<BirthInput>(emptyBirth);
  const [out, setOut] = useState<{ match: MatchResult; boy: Report; girl: Report } | null>(null);
  const [error, setError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const b = report(boy);
    const g = report(girl);
    setError(!b || !g);
    setOut(b && g ? { boy: b, girl: g, match: ashtakoot({ moonLongitude: b.moonLongitude }, { moonLongitude: g.moonLongitude }) } : null);
  };

  const attr = (koota: string, v: string) => {
    const table = ATTR_TABLE[koota];
    return table ? tr.n(table, v) : v;
  };

  return (
    <>
      <h1>{tr.t('navMatching')}</h1>
      <p className="intro">{tr.t('introMatching')}</p>
      <form onSubmit={submit} className="stack">
        <div className="grid two">
          <BirthForm title={tr.t('groom')} value={boy} onChange={setBoy} />
          <BirthForm title={tr.t('bride')} value={girl} onChange={setGirl} />
        </div>
        <div className="row">
          <button className="btn" type="submit">{tr.t('calculate')}</button>
          {error && <span className="time-bad">{tr.t('fillAll')}</span>}
        </div>
      </form>

      {out && (
        <div className="stack" style={{ marginTop: 24 }}>
          <section className="card">
            <div className="score">
              <span className={out.match.total >= 25 ? 'verdict-good' : out.match.total >= 18 ? 'verdict-mid' : 'verdict-bad'}>
                {out.match.total}
              </span>{' '}
              <span className="muted" style={{ fontSize: '1rem' }}>
                {tr.t('outOf')} 36
              </span>
            </div>
            <p>{tr.t(out.match.total >= 25 ? 'matchVerdictHigh' : out.match.total >= 18 ? 'matchVerdictMid' : 'matchVerdictLow')}</p>
            {out.match.nadiDosha && <p className="time-bad">{tr.t('nadiDosha')}</p>}
            {out.match.bhakootDosha && <p className="time-bad">{tr.t('bhakootDosha')}</p>}
          </section>

          <section className="card">
            <p className="hint" style={{ marginTop: 0 }}>{tr.t('xKoota')}</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{tr.t('koota')}</th>
                    <th>{tr.t('groom')}</th>
                    <th>{tr.t('bride')}</th>
                    <th>{tr.t('points')}</th>
                  </tr>
                </thead>
                <tbody>
                  {out.match.kootas.map((k) => (
                    <tr key={k.koota}>
                      <td>{tr.n('koota', k.koota)}</td>
                      <td>{attr(k.koota, k.groom)}</td>
                      <td>{attr(k.koota, k.bride)}</td>
                      <td>
                        <span className={`q ${k.points === k.max ? 'good' : k.points === 0 ? 'bad' : 'neutral'}`}>
                          {k.points} / {k.max}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td><strong>{tr.t('total')}</strong></td>
                    <td colSpan={2}>
                      {tr.n('nakshatra', out.boy.kundli.planets[1].nakshatraKey)} · {tr.n('nakshatra', out.girl.kundli.planets[1].nakshatraKey)}
                    </td>
                    <td><strong>{out.match.total} / 36</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>{tr.t('manglik')}</h2>
            <p className="hint">{tr.t('xManglik')}</p>
            <dl className="kv">
              <dt>{tr.t('groom')}</dt>
              <dd>{tr.t(out.boy.manglik.manglik ? 'manglikYes' : 'manglikNo')}</dd>
              <dt>{tr.t('bride')}</dt>
              <dd>{tr.t(out.girl.manglik.manglik ? 'manglikYes' : 'manglikNo')}</dd>
            </dl>
          </section>
          <p className="hint">{tr.t('matchDisclaimer')}</p>
        </div>
      )}
    </>
  );
}
