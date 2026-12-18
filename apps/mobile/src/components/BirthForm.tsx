import { TextInput, View } from 'react-native';
import type { BirthInput } from '../report';
import { useSettings } from '../settings';
import { useTheme } from '../theme';
import { CityField, DateField, TimeField } from './pickers';
import { Card, styles, T } from './ui';

export function BirthForm({ value, onChange, title }: { value: BirthInput; onChange(v: BirthInput): void; title?: string }) {
  const { tr } = useSettings();
  const t = useTheme();
  const set = (patch: Partial<BirthInput>) => onChange({ ...value, ...patch });
  return (
    <Card title={title}>
      <T muted style={{ fontSize: 13 }}>{tr.t('name')}</T>
      <TextInput
        value={value.name}
        onChangeText={(name) => set({ name })}
        style={{ borderWidth: 1, borderColor: t.border, borderRadius: 8, paddingHorizontal: 12, minHeight: 44, color: t.text, backgroundColor: t.surface }}
      />
      <View style={styles.row}>
        <DateField label={tr.t('birthDate')} value={value.date} onChange={(date) => set({ date })} />
        <TimeField label={tr.t('birthTime')} value={value.time} onChange={(time) => set({ time })} />
      </View>
      <CityField label={tr.t('birthPlace')} value={value.city} onChange={(city) => set({ city })} />
    </Card>
  );
}
