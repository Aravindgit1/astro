'use client';
import { useEffect, useMemo, useState } from 'react';
import { choghadiya, horas, vedicDay, type CivilDate } from '@astro/engine';
import { CityPicker } from '@/components/CityPicker';
import { DateBar } from '@/components/DateBar';
import { useNow, useSettings } from '@/lib/settings';
import { todayIn } from '@/lib/dates';

export default function ChoghadiyaPage() {
  const { tr, city, setCity } = useSettings();
  const [date, setDate] = useState<CivilDate | null>(null);
  const now = useNow();
  useEffect(() => setDate(todayIn(city.timezone)), [city.timezone]);

  const day = useMemo(() => (date ? vedicDay(date, city) : undefined), [date, city]);
  const slots = useMemo(() => (day ? choghadiya(day) : []), [day]);
  const hora = useMemo(() => (day ? horas(day) : []), [day]);

  const tz = city.timezone;
  const t = (d: Date) => tr.time(d, tz, day?.sunrise);
  const isNow = (s: { start: Date; end: Date }) => s.start <= now && now < s.end;

  return (
    <>
      <h1>{tr.t('navChoghadiya')}</h1>
      <p className="intro">{tr.t('introChoghadiya')}</p>
      <div className="controls">
        {date && <DateBar date={date} onChange={setDate} />}
        <CityPicker value={city} onChange={setCity} locate />
      </div>

      {day === undefined ? (
        <p className="muted">{tr.t('loading')}</p>
      ) : day === null ? (
        <div className="banner">{tr.t('noSunrise')}</div>
      ) : (
        <div className="stack">
          <p className="muted">
            {tr.date(day.sunrise, tz)} · {tr.t('sunrise')} {tr.time(day.sunrise, tz)} · {tr.t('sunset')} {tr.time(day.sunset, tz)}
          </p>
          <div className="grid two">
            {(['day', 'night'] as const).map((period) => (
              <section className="card" key={period}>
                <h2>{tr.t(period)}</h2>
                <div className="table-wrap">
                  <table>
                    <tbody>
                      {slots
                        .filter((s) => s.period === period)
                        .map((s) => (
                          <tr key={s.start.getTime()} className={isNow(s) ? 'now' : ''}>
                            <td>
                              {t(s.start)} – {t(s.end)}
                            </td>
                            <td>{tr.n('choghadiya', s.key)}</td>
                            <td>
                              <span className={`q ${s.quality}`}>{tr.t(s.quality)}</span>
                              {isNow(s) && <span className="tag">{tr.t('now')}</span>}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>

          <section className="card">
            <h2>{tr.t('hora')}</h2>
            <div className="grid two">
              {[hora.slice(0, 12), hora.slice(12)].map((half, i) => (
                <div className="table-wrap" key={i}>
                  <table>
                    <thead>
                      <tr>
                        <th colSpan={2}>{tr.t(i === 0 ? 'day' : 'night')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {half.map((h) => (
                        <tr key={h.start.getTime()} className={isNow(h) ? 'now' : ''}>
                          <td>
                            {t(h.start)} – {t(h.end)}
                          </td>
                          <td>{tr.n('graha', h.key)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
