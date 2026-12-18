import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { RASHIS, suggestNames, type BabyName } from '@astro/data';
import { defaultChartStyle } from '@astro/i18n';
import { currentDasha, personalTraits } from '@astro/engine';
import { BirthForm } from '@/components/BirthForm';
import { Chart, type ChartStyle } from '@/components/Chart';
import { SensitivityCard, TraitsList } from '@/components/Personal';
import { Button, Card, Hint, KV, Pill, Screen, styles, T } from '@/components/ui';
import { dms, emptyBirth, report, type BirthInput, type Report } from '@/report';
import { useSettings } from '@/settings';
import { useTheme } from '@/theme';

export default function KundliScreen() {
  const { tr, lang } = useSettings();
  const th = useTheme();
  const [input, setInput] = useState<BirthInput>(emptyBirth);
  const [result, setResult] = useState<Report | null>(null);
  const [error, setError] = useState(false);
  const [style, setStyle] = useState<ChartStyle>('north');
  useEffect(() => setStyle(defaultChartStyle(lang)), [lang]);

  const submit = () => {
    const r = report(input);
    setError(!r);
    setResult(r);
  };

  return (
    <Screen>
      <Hint>{tr.t('introKundli')}</Hint>
      <BirthForm value={input} onChange={setInput} />
      <View style={styles.row}>
        <Button title={tr.t('calculate')} onPress={submit} />
        {error && <T style={{ color: th.bad, flex: 1 }}>{tr.t('fillAll')}</T>}
      </View>
      {result && <KundliResult r={result} name={input.name} style={style} setStyle={setStyle} />}
    </Screen>
  );
}

function KundliResult({ r, name, style, setStyle }: { r: Report; name: string; style: ChartStyle; setStyle(s: ChartStyle): void }) {
  const { tr, me, setMe } = useSettings();
  const moonPoint = r.kundli.planets[1];
  const mine = me?.moonSign === moonPoint.sign && me?.nakshatra === moonPoint.nakshatra;
  const traits = personalTraits(moonPoint.sign);
  const th = useTheme();
  const k = r.kundli;
  const tz = r.timezone;
  const now = new Date();
  const cur = currentDasha(r.dasha, now);
  const [openMd, setOpenMd] = useState<number | null>(cur ? r.dasha.mahadashas.indexOf(cur.mahadasha) : null);
  const d1 = [{ id: 'Lagna', sign: k.lagna.sign }, ...k.planets.map((p) => ({ id: p.graha, sign: p.sign, retrograde: p.retrograde }))];
  const d9 = [{ id: 'Lagna', sign: k.lagna.navamsaSign }, ...k.planets.map((p) => ({ id: p.graha, sign: p.navamsaSign, retrograde: p.retrograde }))];
  const refKey = { lagna: 'refLagna', moon: 'refMoon', venus: 'refVenus' } as const;

  return (
    <>
      <Card>
        <KV label={tr.t('lagna')} hint={tr.t('xLagna')}>
          <T>{`${tr.n('rashi', k.lagna.signKey)} ${dms(k.lagna.degreeInSign)} · ${tr.n('nakshatra', k.lagna.nakshatraKey)} ${tr.t('pada')} ${k.lagna.pada}`}</T>
        </KV>
        <KV label={tr.t('moonSign')} hint={tr.t('xMoonSign')}>
          <T>{`${tr.n('rashi', k.planets[1].signKey)} · ${tr.n('nakshatra', k.planets[1].nakshatraKey)} ${tr.t('pada')} ${k.planets[1].pada}`}</T>
        </KV>
        <KV label={tr.t('ayanamsa')}>
          <T>{`Lahiri ${dms(k.ayanamsa)}`}</T>
        </KV>
      </Card>

      <NameLetters moon={moonPoint} />

      <SensitivityCard items={r.sensitivity} birth={k.utc} timezone={tz} />

      <Card title={tr.t('yourFavourable')}>
        <T muted>{tr.t('byMoonLord', { lord: tr.n('graha', traits.lord) })}</T>
        <TraitsList traits={traits} showDay />
        {mine ? (
          <View style={styles.row}>
            <T style={{ color: th.good, flex: 1 }}>{tr.t('savedAsMine')}</T>
            <Button secondary title={tr.t('removeMine')} onPress={() => setMe(null)} />
          </View>
        ) : (
          <Button secondary title={tr.t('saveAsMine')} onPress={() => setMe({ name, moonSign: moonPoint.sign, nakshatra: moonPoint.nakshatra })} />
        )}
        <T muted style={{ fontSize: 12 }}>{tr.t('traditionalNote')}</T>
      </Card>

      <View style={[styles.row, { justifyContent: 'flex-end' }]}>
        {(['north', 'south'] as const).map((s) => (
          <Button key={s} secondary={style !== s} title={tr.t(s === 'north' ? 'chartNorth' : 'chartSouth')} onPress={() => setStyle(s)} />
        ))}
      </View>
      <Chart title={tr.t('chart')} lagnaSign={k.lagna.sign} bodies={d1} style={style} />
      <Chart title={tr.t('navamsaChart')} lagnaSign={k.lagna.navamsaSign} bodies={d9} style={style} />

      <Card title={tr.t('planets')}>
        {k.planets.map((p) => (
          <View key={p.graha} style={[styles.tableRow, { borderColor: th.border, alignItems: 'flex-start' }]}>
            <T style={{ width: 92, fontWeight: '600' }}>
              {tr.n('graha', p.graha) + (p.retrograde && p.graha !== 'Rahu' && p.graha !== 'Ketu' ? ` (${tr.t('retrograde')})` : '')}
            </T>
            <View style={{ flex: 1 }}>
              <T>{`${tr.n('rashi', p.signKey)} ${dms(p.degreeInSign)} · ${tr.t('house')} ${p.house}`}</T>
              <T muted style={{ fontSize: 13 }}>
                {`${tr.n('nakshatra', p.nakshatraKey)} (${p.pada}) · D9 ${tr.n('rashi', RASHIS[p.navamsaSign - 1])}`}
              </T>
            </View>
          </View>
        ))}
      </Card>

      <Card title={tr.t('manglik')}>
        <Hint>{tr.t('xManglik')}</Hint>
        <T style={{ color: r.manglik.manglik ? th.bad : th.good, fontWeight: '700' }}>{tr.t(r.manglik.manglik ? 'manglikYes' : 'manglikNo')}</T>
        {r.manglik.checks.map((c) => (
          <T key={c.from}>{`• ${tr.t('marsInHouse', { house: c.marsHouse, ref: tr.t(refKey[c.from]) })} — ${tr.t(c.manglik ? 'manglikYes' : 'manglikNo')}`}</T>
        ))}
      </Card>

      <Card title={tr.t('dasha')}>
        <Hint>{tr.t('xDasha')}</Hint>
        <T muted>
          {`${tr.t('balanceAtBirth')}: ${tr.n('graha', r.dasha.birthLord)} ${r.dasha.balanceYears.toFixed(2)} ${tr.t('years')}`}
          {cur ? ` · ${tr.t('current')}: ${tr.n('graha', cur.mahadasha.lord)} / ${tr.n('graha', cur.antardasha.lord)}` : ''}
        </T>
        {r.dasha.mahadashas.map((md, i) => {
          const active = md.start <= now && now < md.end;
          return (
            <View key={md.start.getTime()}>
              <Pressable onPress={() => setOpenMd(openMd === i ? null : i)} style={[styles.tableRow, { borderColor: th.border }]}>
                <T style={{ fontWeight: '700', width: 92 }}>{`${openMd === i ? '▾' : '▸'} ${tr.n('graha', md.lord)}`}</T>
                <T style={{ flex: 1 }}>{`${tr.shortDate(md.start, tz)} – ${tr.shortDate(md.end, tz)}`}</T>
                {active && <Pill kind="plain" text={tr.t('current')} />}
              </Pressable>
              {openMd === i &&
                md.antardashas.map((ad) => (
                  <View key={ad.start.getTime()} style={[styles.tableRow, { borderColor: th.border, paddingLeft: 16 }, ad.start <= now && now < ad.end && { backgroundColor: th.surface2 }]}>
                    <T style={{ width: 76 }}>{tr.n('graha', ad.lord)}</T>
                    <T muted style={{ flex: 1, fontSize: 13 }}>{`${tr.shortDate(ad.start, tz)} – ${tr.shortDate(ad.end, tz)}`}</T>
                  </View>
                ))}
            </View>
          );
        })}
      </Card>
    </>
  );
}

function NameIdeas({ moon, nakshatra }: { moon: { nakshatra: number; pada: number }; nakshatra: string }) {
  const { tr } = useSettings();
  const s = suggestNames(moon.nakshatra, moon.pada);
  if (s.boy.length + s.girl.length === 0) return <Hint>{tr.t('namesNote')}</Hint>;
  // meanings are written in English only, so they are shown to English readers
  const item = ([deva, latin, meaning]: BabyName) => (
    <T key={deva}>
      {tr.script(deva, latin)}
      {tr.lang === 'en' ? <T muted style={{ fontSize: 13 }}>{` · ${meaning}`}</T> : null}
    </T>
  );
  return (
    <>
      <T style={[styles.cardTitle, { marginTop: 8 }]}>{tr.t('nameIdeas')}</T>
      {s.fromOtherSounds && <Hint>{tr.t('noNamesForSound', { syllable: tr.syllable(moon.nakshatra, moon.pada), nakshatra })}</Hint>}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {(['boy', 'girl'] as const).map((g) =>
          s[g].length ? (
            <View key={g} style={{ flex: 1, gap: 2 }}>
              <T style={{ fontWeight: '700' }}>{tr.t(g === 'boy' ? 'boys' : 'girls')}</T>
              {s[g].map(item)}
            </View>
          ) : null,
        )}
      </View>
      <Hint>{tr.t('namesNote')}</Hint>
    </>
  );
}

/** Traditional first sound for a newborn's name, from the Moon's nakshatra and pada. */
function NameLetters({ moon }: { moon: { nakshatra: number; nakshatraKey: string; pada: number } }) {
  const { tr } = useSettings();
  const th = useTheme();
  const nakshatra = tr.n('nakshatra', moon.nakshatraKey);
  const others = [1, 2, 3, 4].filter((p) => p !== moon.pada).map((p) => tr.syllable(moon.nakshatra, p));
  return (
    <Card title={tr.t('nameLetters')}>
      <Hint>{tr.t('nameLettersIntro', { nakshatra, pada: moon.pada })}</Hint>
      <KV label={tr.t('nameMain')}>
        <T style={{ fontSize: 26, fontWeight: '700', lineHeight: 34, color: th.accent }}>{tr.syllable(moon.nakshatra, moon.pada)}</T>
      </KV>
      <KV label={tr.t('nameOthers', { nakshatra })}>
        <T>{others.join(' · ')}</T>
      </KV>
      <NameIdeas moon={moon} nakshatra={nakshatra} />
      <Hint>{tr.t('nameTimeNote', { section: tr.t('sensitivity') })}</Hint>
    </Card>
  );
}
