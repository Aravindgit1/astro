'use client';
import { useEffect, useMemo, useState } from 'react';
import {
  amantaMonth, amritKaal, ayanaOf, chandrabala, choghadiya, dayTraits, durmuhurtas, kaal, kollamYear, localMidnight, lunarMonth,
  muhurtas, nowStatus, panchang, personalTraits, rituOf, samvat, solarMonth, tarabala, varjyam,
  type CivilDate, type Span,
} from '@astro/engine';
import Link from 'next/link';
import { solarCalendarOf, type Table } from '@astro/i18n';
import { CityPicker } from '@/components/CityPicker';
import { DateBar } from '@/components/DateBar';
import { TraitsList } from '@/components/Favourable';
import { Term } from '@/components/Term';
import { useNow, useSettings } from '@/lib/settings';
import { todayIn } from '@/lib/dates';

export default function PanchangPage() {
  const { tr, city, setCity, me, lang, monthSystem, setMonthSystem } = useSettings();
  const [date, setDate] = useState<CivilDate | null>(null);
  const now = useNow();
  // "today" depends on the browser clock and the city's zone, so it is set after mount
  useEffect(() => setDate(todayIn(city.timezone)), [city.timezone]);

  const data = useMemo(() => {
    if (!date) return null;
    const p = panchang(date, city);
    const from = p.day?.sunrise ?? localMidnight(date, city.timezone);
    const to = p.day?.nextSunrise ?? new Date(from.getTime() + 86_400_000);
    const amanta = amantaMonth(from);
    const solarRule = solarCalendarOf(lang);
    const solar = solarRule ? solarMonth(date, city, solarRule) : null;
    return {
      p,
      from,
      to,
      cho: p.day ? choghadiya(p.day) : [],
      k: p.day && kaal(p.day),
      m: p.day && muhurtas(p.day),
      dur: p.day ? durmuhurtas(p.day) : [],
      varj: varjyam(p.nakshatras, from, to),
      amrit: amritKaal(p.nakshatras, from, to),
      cal: {
        month: lunarMonth(from, monthSystem),
        samvat: samvat(from, amanta.index, city.timezone),
        ritu: rituOf(amanta.index),
        ayana: ayanaOf(from),
        solarRule,
        solar,
        kollam: solar && solarRule === 'malayalam' ? kollamYear(date, solar) : null,
      },
    };
  }, [date, city, lang, monthSystem]);

  const tz = city.timezone;
  const ref = date ? new Date(localMidnight(date, tz).getTime() + 12 * 3_600_000) : undefined;
  const time = (d: Date | null) => tr.time(d, tz, ref);
  const range = (a: { start: Date; end: Date }) => `${time(a.start)} – ${time(a.end)}`;
  const inRange = (a: { start: Date; end: Date }) => a.start <= now && now < a.end;

  const spans = (table: Table, list: Span[], extra?: (s: Span, i: number) => string) =>
    list.map((s, i) => (
      <div key={`${s.number}-${i}`}>
        {tr.n(table, s.key)}
        {extra?.(s, i)} <span className="end">{s.end ? tr.t('upto', { time: time(s.end) }) : ''}</span>
      </div>
    ));

  return (
    <>
      <h1>{tr.t('navPanchang')}</h1>
      <p className="intro">{tr.t('introPanchang')}</p>
      <div className="controls">
        {date && <DateBar date={date} onChange={setDate} />}
        <CityPicker value={city} onChange={setCity} locate />
      </div>

      {!data ? (
        <p className="muted">{tr.t('loading')}</p>
      ) : (
        <div className="stack">
          {data.from <= now && now < data.to && <RightNow data={data} now={now} time={time} />}
          <section className="card">
            <h2>
              {ref && tr.date(ref, tz)} · {tr.n('vara', data.p.vara.key)}
            </h2>
            <div className="sun-row">
              {(
                [
                  ['sunrise', data.p.sunrise],
                  ['sunset', data.p.sunset],
                  ['moonrise', data.p.moonrise],
                  ['moonset', data.p.moonset],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <span className="label">{tr.t(k)}</span>
                  <span className="value">{tr.time(v, tz, ref)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>{tr.t('calendarInfo')}</h2>
            <dl className="kv">
              <Term k="lunarMonth" x="xLunarMonth" />
              <dd>
                {data.cal.month.adhika ? `${tr.t('adhika')} ` : ''}
                {tr.n('month', data.cal.month.key)}
                <div className="seg" role="group" aria-label={tr.t('monthSystem')} style={{ marginLeft: 10, verticalAlign: 'middle' }}>
                  {(['amanta', 'purnimanta'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={monthSystem === m ? 'on' : ''}
                      aria-pressed={monthSystem === m}
                      title={tr.t(m === 'amanta' ? 'amantaHint' : 'purnimantaHint')}
                      onClick={() => setMonthSystem(m)}
                    >
                      {tr.t(m)}
                    </button>
                  ))}
                </div>
              </dd>
              {data.cal.solar && data.cal.solarRule && (
                <>
                  <dt>{tr.t(data.cal.solarRule === 'tamil' ? 'tamilMonth' : 'malayalamMonth')}</dt>
                  <dd>
                    {tr.n(data.cal.solarRule === 'tamil' ? 'tamilMonth' : 'malayalamMonth', data.cal.solar.signKey)} {data.cal.solar.day}
                    {data.cal.kollam !== null && ` · ${tr.t('kollamEra')} ${data.cal.kollam}`}
                  </dd>
                </>
              )}
              <Term k="vikramSamvat" x="xSamvat" />
              <dd>
                {data.cal.samvat.vikram} · {tr.t('shakaSamvat')} {data.cal.samvat.shaka}
              </dd>
              <Term k="ritu" x="xRitu" />
              <dd>
                {tr.n('ritu', data.cal.ritu)} · {tr.n('ayana', data.cal.ayana)}
              </dd>
            </dl>
          </section>

          {!data.p.day && <div className="banner">{tr.t('noSunrise')}</div>}
          {data.p.vriddhiTithi && <div className="banner">{tr.t('vriddhi')}</div>}

          <div className="grid two">
            <section className="card">
              <h2>{tr.t('navPanchang')}</h2>
              <dl className="kv">
                <Term k="tithi" x="xTithi" />
                <dd>
                  {data.p.tithis.map((s, i) => (
                    <div key={i}>
                      {tr.n('paksha', s.paksha)} {tr.n('tithi', s.key)}
                      {s.kshaya && <span className="tag">{tr.t('kshaya')}</span>}{' '}
                      <span className="end">{s.end ? tr.t('upto', { time: time(s.end) }) : ''}</span>
                    </div>
                  ))}
                </dd>
                <Term k="nakshatra" x="xNakshatra" />
                <dd>{spans('nakshatra', data.p.nakshatras)}</dd>
                <Term k="yoga" x="xYoga" />
                <dd>{spans('yoga', data.p.yogas)}</dd>
                <Term k="karana" x="xKarana" />
                <dd>{spans('karana', data.p.karanas)}</dd>
                <Term k="moonSign" x="xMoonSign" />
                <dd>{spans('rashi', data.p.moonSigns)}</dd>
                <Term k="sunSign" x="xSunSign" />
                <dd>{tr.n('rashi', data.p.sunSign.key)}</dd>
              </dl>
            </section>

            {data.k && data.m && (
              <section className="card">
                <h2>{tr.t('auspicious')}</h2>
                <p className="hint">{tr.t('auspiciousHint')}</p>
                <dl className="kv">
                  <Term k="brahma" x="xBrahma" />
                  <dd className="time-good">{range(data.m.brahma)}</dd>
                  <Term k="abhijit" x="xAbhijit" />
                  <dd className={data.m.abhijit.notRecommended ? '' : 'time-good'}>
                    {range(data.m.abhijit)}
                    {data.m.abhijit.notRecommended && <div className="end">{tr.t('notOnWednesday')}</div>}
                  </dd>
                  {data.amrit.length > 0 && (
                    <>
                      <Term k="amritKaal" x="xAmrit" />
                      <dd className="time-good">
                        {data.amrit.map((a, i) => (
                          <div key={i}>{range(a)}</div>
                        ))}
                      </dd>
                    </>
                  )}
                </dl>
                <h3>{tr.t('inauspicious')}</h3>
                <p className="hint">{tr.t('inauspiciousHint')}</p>
                <dl className="kv">
                  {(['rahuKaal', 'yamaganda', 'gulika'] as const).map((k) => (
                    <div key={k} style={{ display: 'contents' }}>
                      <Term k={k} x={({ rahuKaal: 'xRahu', yamaganda: 'xYamaganda', gulika: 'xGulika' } as const)[k]} />
                      <dd className="time-bad">
                        {range(data.k![k])}
                        {inRange(data.k![k]) && <span className="tag">{tr.t('now')}</span>}
                      </dd>
                    </div>
                  ))}
                  <Term k="durmuhurtam" x="xDurmuhurtam" />
                  <dd className="time-bad">
                    {data.dur.map((d, i) => (
                      <div key={i}>{range(d)}</div>
                    ))}
                  </dd>
                  {data.varj.length > 0 && (
                    <>
                      <Term k="varjyam" x="xVarjyam" />
                      <dd className="time-bad">
                        {data.varj.map((v, i) => (
                          <div key={i}>{range(v)}</div>
                        ))}
                      </dd>
                    </>
                  )}
                </dl>
              </section>
            )}
          </div>
          <div className="grid two">
            <section className="card">
              <h2>{tr.t('favourableToday')}</h2>
              <dl className="kv" style={{ marginBottom: 6 }}>
                <Term k="dayLord" x="xDayLord" />
                <dd>
                  {tr.n('graha', dayTraits(data.p.vara.number).lord)} ({tr.n('vara', data.p.vara.key)})
                </dd>
              </dl>
              <TraitsList traits={dayTraits(data.p.vara.number)} />
              <p className="hint">{tr.t('traditionalNote')}</p>
            </section>

            <section className="card">
              <h2>
                {tr.t('forYouToday')}
                {me?.name ? ` · ${me.name}` : ''}
              </h2>
              {!me ? (
                <p className="muted">
                  <Link href="/kundli/">{tr.t('personalHint')}</Link>
                </p>
              ) : (
                <>
                  {personalTraits(me.moonSign).day === data.p.vara.number && (
                    <p className="time-good">{tr.t('yourDayToday')}</p>
                  )}
                  <dl className="kv">
                    <Term k="tarabala" x="xTarabala" />
                    <dd>
                      {data.p.nakshatras.map((s, i) => {
                        const tb = tarabala(me.nakshatra, s.number);
                        return (
                          <div key={i}>
                            <span className={`q ${tb.quality}`}>{tr.n('tara', tb.key)}</span> {tr.n('nakshatra', s.key)}{' '}
                            <span className="end">{s.end ? tr.t('upto', { time: time(s.end) }) : ''}</span>
                          </div>
                        );
                      })}
                    </dd>
                    <Term k="chandrabala" x="xChandrabala" />
                    <dd>
                      {data.p.moonSigns.map((s, i) => {
                        const cb = chandrabala(me.moonSign, s.number);
                        return (
                          <div key={i}>
                            <span className={`q ${cb.quality}`}>{tr.t(cb.quality === 'good' ? 'good' : 'bad')}</span>{' '}
                            {tr.t('moonInHouse', { house: cb.house })}{' '}
                            <span className="end">{s.end ? tr.t('upto', { time: time(s.end) }) : ''}</span>
                          </div>
                        );
                      })}
                    </dd>
                  </dl>
                  <h3>{tr.t('yourFavourable')}</h3>
                  <TraitsList traits={personalTraits(me.moonSign)} showDay />
                </>
              )}
            </section>
          </div>

          <p className="hint">
            {tr.t('timezone')}: {tz}
          </p>
        </div>
      )}
    </>
  );
}

/** One plain sentence on whether now is a good time, then the next good and the next bad time. */
function RightNow({ data, now, time }: { data: DayData; now: Date; time: (d: Date) => string }) {
  const { tr } = useSettings();
  const st = nowStatus({ kaal: data.k, muhurtas: data.m, durmuhurtas: data.dur, varjyam: data.varj, amritKaal: data.amrit, choghadiya: data.cho }, now);
  const slot = st.choghadiya;
  const status = st.bad
    ? { cls: 'time-bad', text: tr.t('nowAvoid', { name: tr.t(st.bad.kind), time: time(st.bad.end) }) }
    : st.good
      ? { cls: 'time-good', text: tr.t('nowGood', { name: tr.t(st.good.kind), time: time(st.good.end) }) }
      : slot
        ? {
            cls: slot.quality === 'good' ? 'time-good' : slot.quality === 'bad' ? 'time-bad' : '',
            text: tr.t('nowChoghadiya', { name: tr.n('choghadiya', slot.key), quality: tr.t(slot.quality), time: time(slot.end) }),
          }
        : null;
  const ng = st.nextGood;
  const nb = st.nextBad;
  return (
    <section className="card now-card" aria-live="polite">
      <h2>{tr.t('rightNow')}</h2>
      {status && <p className={`status ${status.cls}`}>{status.text}</p>}
      {ng && <p className="time-good">{tr.t('nextGood', { name: tr.t(ng.kind), from: time(ng.start), to: time(ng.end) })}</p>}
      {nb && <p className="time-bad">{tr.t('nextAvoid', { name: tr.t(nb.kind), from: time(nb.start), to: time(nb.end) })}</p>}
    </section>
  );
}

interface DayData {
  k: ReturnType<typeof kaal> | null;
  m: ReturnType<typeof muhurtas> | null;
  dur: { start: Date; end: Date }[];
  varj: { start: Date; end: Date }[];
  amrit: { start: Date; end: Date }[];
  cho: ReturnType<typeof choghadiya>;
}
