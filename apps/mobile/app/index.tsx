import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  amantaMonth, amritKaal, ayanaOf, chandrabala, civilDateOf, dayTraits, durmuhurtas, kaal, kollamYear, localMidnight,
  lunarMonth, muhurtas, nowStatus, panchang, personalTraits, rituOf, samvat, solarMonth, tarabala, varjyam,
  choghadiya, type CivilDate, type Span,
} from '@astro/engine';
import { Link } from 'expo-router';
import { solarCalendarOf, type Table } from '@astro/i18n';
import { TraitsList } from '@/components/Personal';
import { CityField, DateNav } from '@/components/pickers';
import { Button, Card, Hint, KV, Pill, Screen, styles, T } from '@/components/ui';
import { useNow, useSettings } from '@/settings';
import { useTheme } from '@/theme';

export default function PanchangScreen() {
  const { tr, city, setCity, me, lang, monthSystem, setMonthSystem } = useSettings();
  const th = useTheme();
  const now = useNow();
  const tz = city.timezone;
  const today = () => civilDateOf(new Date(), tz);
  const [date, setDate] = useState<CivilDate>(today);
  useEffect(() => setDate(civilDateOf(new Date(), tz)), [tz]);

  const data = useMemo(() => {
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

  const ref = new Date(localMidnight(date, tz).getTime() + 12 * 3_600_000);
  const time = (d: Date | null) => tr.time(d, tz, ref);
  const range = (a: { start: Date; end: Date }) => `${time(a.start)} – ${time(a.end)}`;

  const spans = (table: Table, list: Span[]) =>
    list.map((s, i) => (
      <T key={i}>
        {tr.n(table, s.key)}
        {s.end ? <T muted style={{ fontSize: 13 }}>{'  ' + tr.t('upto', { time: time(s.end) })}</T> : null}
      </T>
    ));

  return (
    <Screen>
      <Hint>{tr.t('introPanchang')}</Hint>
      <DateNav date={date} onChange={setDate} today={today} />
      <CityField value={city} onChange={setCity} locate />

      {data.from <= now && now < data.to && <RightNow data={data} now={now} time={time} />}

      <Card title={`${tr.date(ref, tz)} · ${tr.n('vara', data.p.vara.key)}`}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {([['sunrise', data.p.sunrise], ['sunset', data.p.sunset], ['moonrise', data.p.moonrise], ['moonset', data.p.moonset]] as const).map(([k, v]) => (
            <View key={k} style={{ backgroundColor: th.surface2, borderRadius: 8, padding: 10, flexBasis: '47%', flexGrow: 1 }}>
              <T muted style={{ fontSize: 12 }}>{tr.t(k)}</T>
              <T style={{ fontSize: 18, fontWeight: '700' }}>{tr.time(v, tz, ref)}</T>
            </View>
          ))}
        </View>
      </Card>

      <Card title={tr.t('calendarInfo')}>
        <KV label={tr.t('lunarMonth')} hint={tr.t('xLunarMonth')}>
          <T>{`${data.cal.month.adhika ? tr.t('adhika') + ' ' : ''}${tr.n('month', data.cal.month.key)}`}</T>
          <View style={[styles.row, { marginTop: 6 }]}>
            {(['amanta', 'purnimanta'] as const).map((m) => (
              <Button key={m} secondary={monthSystem !== m} title={tr.t(m)} onPress={() => setMonthSystem(m)} />
            ))}
          </View>
        </KV>
        {data.cal.solar && data.cal.solarRule ? (
          <KV label={tr.t(data.cal.solarRule === 'tamil' ? 'tamilMonth' : 'malayalamMonth')}>
            <T>
              {`${tr.n(data.cal.solarRule === 'tamil' ? 'tamilMonth' : 'malayalamMonth', data.cal.solar.signKey)} ${data.cal.solar.day}`}
              {data.cal.kollam !== null ? ` · ${tr.t('kollamEra')} ${data.cal.kollam}` : ''}
            </T>
          </KV>
        ) : null}
        <KV label={tr.t('vikramSamvat')} hint={tr.t('xSamvat')}>
          <T>{`${data.cal.samvat.vikram} · ${tr.t('shakaSamvat')} ${data.cal.samvat.shaka}`}</T>
        </KV>
        <KV label={tr.t('ritu')} hint={tr.t('xRitu')}>
          <T>{`${tr.n('ritu', data.cal.ritu)} · ${tr.n('ayana', data.cal.ayana)}`}</T>
        </KV>
      </Card>

      {!data.p.day && <Pill kind="neutral" text={tr.t('noSunrise')} />}
      {data.p.vriddhiTithi && <Pill kind="neutral" text={tr.t('vriddhi')} />}

      <Card title={tr.t('navPanchang')}>
        <KV label={tr.t('tithi')} hint={tr.t('xTithi')}>
          {data.p.tithis.map((s, i) => (
            <T key={i}>
              {`${tr.n('paksha', s.paksha)} ${tr.n('tithi', s.key)}${s.kshaya ? ` (${tr.t('kshaya')})` : ''}`}
              {s.end ? <T muted style={{ fontSize: 13 }}>{'  ' + tr.t('upto', { time: time(s.end) })}</T> : null}
            </T>
          ))}
        </KV>
        <KV label={tr.t('nakshatra')} hint={tr.t('xNakshatra')}>{spans('nakshatra', data.p.nakshatras)}</KV>
        <KV label={tr.t('yoga')} hint={tr.t('xYoga')}>{spans('yoga', data.p.yogas)}</KV>
        <KV label={tr.t('karana')} hint={tr.t('xKarana')}>{spans('karana', data.p.karanas)}</KV>
        <KV label={tr.t('moonSign')} hint={tr.t('xMoonSign')}>{spans('rashi', data.p.moonSigns)}</KV>
        <KV label={tr.t('sunSign')} hint={tr.t('xSunSign')}>
          <T>{tr.n('rashi', data.p.sunSign.key)}</T>
        </KV>
      </Card>

      {data.k && data.m && (
        <Card title={tr.t('auspicious')}>
          <Hint>{tr.t('auspiciousHint')}</Hint>
          <KV label={tr.t('brahma')} hint={tr.t('xBrahma')}>
            <T style={{ color: th.good }}>{range(data.m.brahma)}</T>
          </KV>
          <KV label={tr.t('abhijit')} hint={tr.t('xAbhijit')}>
            <T style={{ color: data.m.abhijit.notRecommended ? th.text : th.good }}>{range(data.m.abhijit)}</T>
            {data.m.abhijit.notRecommended && <T muted style={{ fontSize: 13 }}>{tr.t('notOnWednesday')}</T>}
          </KV>
          {data.amrit.length > 0 && (
            <KV label={tr.t('amritKaal')} hint={tr.t('xAmrit')}>
              {data.amrit.map((a, i) => (
                <T key={i} style={{ color: th.good }}>{range(a)}</T>
              ))}
            </KV>
          )}
          <T style={[styles.cardTitle, { marginTop: 8 }]}>{tr.t('inauspicious')}</T>
          <Hint>{tr.t('inauspiciousHint')}</Hint>
          {(['rahuKaal', 'yamaganda', 'gulika'] as const).map((k) => (
            <KV key={k} label={tr.t(k)} hint={tr.t(({ rahuKaal: 'xRahu', yamaganda: 'xYamaganda', gulika: 'xGulika' } as const)[k])}>
              <View style={styles.row}>
                <T style={{ color: th.bad }}>{range(data.k![k])}</T>
                {data.k![k].start <= now && now < data.k![k].end && <Pill kind="plain" text={tr.t('now')} />}
              </View>
            </KV>
          ))}
          <KV label={tr.t('durmuhurtam')} hint={tr.t('xDurmuhurtam')}>
            {data.dur.map((d, i) => (
              <T key={i} style={{ color: th.bad }}>{range(d)}</T>
            ))}
          </KV>
          {data.varj.length > 0 && (
            <KV label={tr.t('varjyam')} hint={tr.t('xVarjyam')}>
              {data.varj.map((v, i) => (
                <T key={i} style={{ color: th.bad }}>{range(v)}</T>
              ))}
            </KV>
          )}
        </Card>
      )}
      <Card title={tr.t('favourableToday')}>
        <KV label={tr.t('dayLord')} hint={tr.t('xDayLord')}>
          <T>{`${tr.n('graha', dayTraits(data.p.vara.number).lord)} (${tr.n('vara', data.p.vara.key)})`}</T>
        </KV>
        <TraitsList traits={dayTraits(data.p.vara.number)} />
        <T muted style={{ fontSize: 12 }}>{tr.t('traditionalNote')}</T>
      </Card>

      <Card title={tr.t('forYouToday') + (me?.name ? ` · ${me.name}` : '')}>
        {!me ? (
          <Link href="/kundli">
            <T style={{ color: th.accent }}>{tr.t('personalHint')}</T>
          </Link>
        ) : (
          <>
            {personalTraits(me.moonSign).day === data.p.vara.number && <T style={{ color: th.good }}>{tr.t('yourDayToday')}</T>}
            <KV label={tr.t('tarabala')} hint={tr.t('xTarabala')}>
              {data.p.nakshatras.map((s, i) => {
                const tb = tarabala(me.nakshatra, s.number);
                return (
                  <View key={i} style={[styles.row, { flexWrap: 'wrap' }]}>
                    <Pill kind={tb.quality} text={tr.n('tara', tb.key)} />
                    <T>{tr.n('nakshatra', s.key)}</T>
                    {s.end ? <T muted style={{ fontSize: 13 }}>{tr.t('upto', { time: time(s.end) })}</T> : null}
                  </View>
                );
              })}
            </KV>
            <KV label={tr.t('chandrabala')} hint={tr.t('xChandrabala')}>
              {data.p.moonSigns.map((s, i) => {
                const cb = chandrabala(me.moonSign, s.number);
                return (
                  <View key={i} style={{ gap: 2 }}>
                    <Pill kind={cb.quality} text={tr.t(cb.quality === 'good' ? 'good' : 'bad')} />
                    <T>{tr.t('moonInHouse', { house: cb.house })}</T>
                    {s.end ? <T muted style={{ fontSize: 13 }}>{tr.t('upto', { time: time(s.end) })}</T> : null}
                  </View>
                );
              })}
            </KV>
            <T style={[styles.cardTitle, { marginTop: 8 }]}>{tr.t('yourFavourable')}</T>
            <TraitsList traits={personalTraits(me.moonSign)} showDay />
          </>
        )}
      </Card>
    </Screen>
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

/** One plain sentence on whether now is a good time, then the next good and the next bad time. */
function RightNow({ data, now, time }: { data: DayData; now: Date; time: (d: Date) => string }) {
  const { tr } = useSettings();
  const th = useTheme();
  const st = nowStatus({ kaal: data.k, muhurtas: data.m, durmuhurtas: data.dur, varjyam: data.varj, amritKaal: data.amrit, choghadiya: data.cho }, now);
  const slot = st.choghadiya;
  const status = st.bad
    ? { color: th.bad, text: tr.t('nowAvoid', { name: tr.t(st.bad.kind), time: time(st.bad.end) }) }
    : st.good
      ? { color: th.good, text: tr.t('nowGood', { name: tr.t(st.good.kind), time: time(st.good.end) }) }
      : slot
        ? {
            color: slot.quality === 'good' ? th.good : slot.quality === 'bad' ? th.bad : th.text,
            text: tr.t('nowChoghadiya', { name: tr.n('choghadiya', slot.key), quality: tr.t(slot.quality), time: time(slot.end) }),
          }
        : null;
  const ng = st.nextGood;
  const nb = st.nextBad;
  return (
    <Card title={tr.t('rightNow')} style={{ borderLeftWidth: 4, borderLeftColor: th.now }}>
      {status && <T style={{ color: status.color, fontSize: 17, fontWeight: '600' }}>{status.text}</T>}
      {ng && <T style={{ color: th.good }}>{tr.t('nextGood', { name: tr.t(ng.kind), from: time(ng.start), to: time(ng.end) })}</T>}
      {nb && <T style={{ color: th.bad }}>{tr.t('nextAvoid', { name: tr.t(nb.kind), from: time(nb.start), to: time(nb.end) })}</T>}
    </Card>
  );
}
