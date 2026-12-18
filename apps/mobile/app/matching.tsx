import { useState } from 'react';
import { View } from 'react-native';
import { ashtakoot, type MatchResult } from '@astro/engine';
import type { Table } from '@astro/i18n';
import { BirthForm } from '@/components/BirthForm';
import { Button, Card, Hint, KV, Pill, Screen, styles, T } from '@/components/ui';
import { emptyBirth, report, type BirthInput, type Report } from '@/report';
import { useSettings } from '@/settings';
import { useTheme } from '@/theme';

const ATTR_TABLE: Record<string, Table | null> = {
  Varna: 'varna', Vashya: 'vashya', Tara: null, Yoni: 'yoni', GrahaMaitri: 'graha', Gana: 'gana', Bhakoot: 'rashi', Nadi: 'nadi',
};

export default function MatchingScreen() {
  const { tr } = useSettings();
  const th = useTheme();
  const [boy, setBoy] = useState<BirthInput>(emptyBirth);
  const [girl, setGirl] = useState<BirthInput>(emptyBirth);
  const [out, setOut] = useState<{ match: MatchResult; boy: Report; girl: Report } | null>(null);
  const [error, setError] = useState(false);

  const submit = () => {
    const b = report(boy);
    const g = report(girl);
    setError(!b || !g);
    setOut(b && g ? { boy: b, girl: g, match: ashtakoot({ moonLongitude: b.moonLongitude }, { moonLongitude: g.moonLongitude }) } : null);
  };
  const attr = (koota: string, v: string) => (ATTR_TABLE[koota] ? tr.n(ATTR_TABLE[koota]!, v) : v);

  return (
    <Screen>
      <Hint>{tr.t('introMatching')}</Hint>
      <BirthForm title={tr.t('groom')} value={boy} onChange={setBoy} />
      <BirthForm title={tr.t('bride')} value={girl} onChange={setGirl} />
      <View style={styles.row}>
        <Button title={tr.t('calculate')} onPress={submit} />
        {error && <T style={{ color: th.bad, flex: 1 }}>{tr.t('fillAll')}</T>}
      </View>

      {out && (
        <>
          <Card>
            <T style={{ fontSize: 34, fontWeight: '700', lineHeight: 42, color: out.match.total >= 25 ? th.good : out.match.total >= 18 ? th.neutral : th.bad }}>
              {String(out.match.total)}
              <T muted style={{ fontSize: 16 }}>{`  ${tr.t('outOf')} 36`}</T>
            </T>
            <T>{tr.t(out.match.total >= 25 ? 'matchVerdictHigh' : out.match.total >= 18 ? 'matchVerdictMid' : 'matchVerdictLow')}</T>
            {out.match.nadiDosha && <T style={{ color: th.bad }}>{tr.t('nadiDosha')}</T>}
            {out.match.bhakootDosha && <T style={{ color: th.bad }}>{tr.t('bhakootDosha')}</T>}
          </Card>
          <Card>
            <Hint>{tr.t('xKoota')}</Hint>
            <View style={[styles.tableRow, { borderColor: th.border }]}>
              <T muted style={{ flex: 1.2, fontSize: 13 }}>{tr.t('koota')}</T>
              <T muted style={{ flex: 1, fontSize: 13 }}>{tr.t('groom')}</T>
              <T muted style={{ flex: 1, fontSize: 13 }}>{tr.t('bride')}</T>
              <T muted style={{ width: 56, fontSize: 13 }}>{tr.t('points')}</T>
            </View>
            {out.match.kootas.map((k) => (
              <View key={k.koota} style={[styles.tableRow, { borderColor: th.border }]}>
                <T style={{ flex: 1.2 }}>{tr.n('koota', k.koota)}</T>
                <T style={{ flex: 1 }}>{attr(k.koota, k.groom)}</T>
                <T style={{ flex: 1 }}>{attr(k.koota, k.bride)}</T>
                <View style={{ width: 56 }}>
                  <Pill kind={k.points === k.max ? 'good' : k.points === 0 ? 'bad' : 'neutral'} text={`${k.points}/${k.max}`} />
                </View>
              </View>
            ))}
          </Card>
          <Card title={tr.t('manglik')}>
            <Hint>{tr.t('xManglik')}</Hint>
            <KV label={tr.t('groom')}>
              <T>{tr.t(out.boy.manglik.manglik ? 'manglikYes' : 'manglikNo')}</T>
            </KV>
            <KV label={tr.t('bride')}>
              <T>{tr.t(out.girl.manglik.manglik ? 'manglikYes' : 'manglikNo')}</T>
            </KV>
          </Card>
          <T muted style={{ fontSize: 13 }}>{tr.t('matchDisclaimer')}</T>
        </>
      )}
    </Screen>
  );
}
