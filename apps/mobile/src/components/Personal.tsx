import { View } from 'react-native';
import { NAKSHATRAS, RASHIS, VARAS } from '@astro/data';
import { COLOUR_HEX, type SensitivityItem, type Traits } from '@astro/engine';
import type { Translator, UiKey } from '@astro/i18n';
import { useSettings } from '../settings';
import { useTheme } from '../theme';
import { Card, KV, Pill, styles, T } from './ui';

export function TraitsList({ traits, showDay }: { traits: Traits; showDay?: boolean }) {
  const { tr } = useSettings();
  const th = useTheme();
  return (
    <>
      {showDay && (
        <KV label={tr.t('favourableDay')}>
          <T>{tr.n('vara', VARAS[traits.day])}</T>
        </KV>
      )}
      <KV label={tr.t('colour')}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {traits.colours.map((c) => (
            <View key={c} style={styles.row}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: COLOUR_HEX[c], borderWidth: 1, borderColor: th.border }} />
              <T>{tr.n('colour', c)}</T>
            </View>
          ))}
        </View>
      </KV>
      <KV label={tr.t('number')}>
        <T>{String(traits.number)}</T>
      </KV>
      <KV label={tr.t('direction')}>
        <T>{tr.n('direction', traits.direction)}</T>
      </KV>
    </>
  );
}

const SENSITIVE_MS = 10 * 60_000;
const LABEL: Record<SensitivityItem['factor'], [UiKey, UiKey]> = {
  lagna: ['lagna', 'lagnaAffects'],
  navamsaLagna: ['navamsaLagna', 'navamsaAffects'],
  moonSign: ['moonSign', 'moonSignAffects'],
  moonNakshatra: ['moonNakshatra', 'moonNakshatraAffects'],
  moonPada: ['moonPada', 'moonPadaAffects'],
};

function duration(ms: number | null, tr: Translator): string {
  if (ms === null) return tr.t('beyondRange');
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `${min} ${tr.t('minutes')}`;
  return `${Math.floor(min / 60)} ${tr.t('hours')} ${String(min % 60).padStart(2, '0')} ${tr.t('minutes')}`;
}

function valueText(it: SensitivityItem, tr: Translator): string {
  if (it.factor === 'moonNakshatra') return tr.n('nakshatra', NAKSHATRAS[it.value - 1]);
  if (it.factor === 'moonPada') return `${tr.t('pada')} ${it.value}`;
  return tr.n('rashi', RASHIS[it.value - 1]);
}

export function SensitivityCard({ items, birth, timezone }: { items: SensitivityItem[]; birth: Date; timezone: string }) {
  const { tr } = useSettings();
  const th = useTheme();
  return (
    <Card title={tr.t('sensitivity')}>
      <T muted style={{ fontSize: 13 }}>{tr.t('sensitivityIntro')}</T>
      {items.map((it) => {
        const before = it.from ? birth.getTime() - it.from.getTime() : null;
        const after = it.to ? it.to.getTime() - birth.getTime() : null;
        const sensitive = Math.min(before ?? Infinity, after ?? Infinity) < SENSITIVE_MS;
        const [label, affects] = LABEL[it.factor];
        return (
          <View key={it.factor} style={[styles.tableRow, { borderColor: th.border, alignItems: 'flex-start' }]}>
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: '600' }}>{tr.t(label)}</T>
              <T muted style={{ fontSize: 12 }}>{tr.t(affects)}</T>
            </View>
            <View style={{ flex: 1.3, gap: 2 }}>
              <View style={styles.row}>
                <T>{valueText(it, tr)}</T>
                {sensitive && <Pill kind="bad" text={tr.t('sensitive')} />}
              </View>
              <T style={{ fontSize: 13 }}>
                {`${it.from ? tr.time(it.from, timezone, birth) : '…'} – ${it.to ? tr.time(it.to, timezone, birth) : '…'}`}
              </T>
              <T muted style={{ fontSize: 12 }}>{tr.t('margin', { before: duration(before, tr), after: duration(after, tr) })}</T>
            </View>
          </View>
        );
      })}
    </Card>
  );
}
