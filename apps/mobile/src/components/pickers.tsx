import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { FlatList, Modal, Platform, Pressable, TextInput, View } from 'react-native';
import { cityLabel, loadCities, type City, type CityIndex } from '@astro/data';
import { addDays, type CivilDate } from '@astro/engine';
import { useSettings } from '../settings';
import { useTheme } from '../theme';
import { Button, styles, T } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');
export const isoOf = (d: CivilDate) => `${d.year}-${pad(d.month)}-${pad(d.day)}`;

/** Picker dates are device-local; only their Y/M/D (or h:m) fields are used. */
function openPicker(mode: 'date' | 'time', value: Date, onPick: (d: Date) => void) {
  DateTimePickerAndroid.open({
    mode,
    value,
    is24Hour: true,
    minimumDate: new Date(1900, 0, 1),
    maximumDate: new Date(2100, 11, 31),
    onChange: (e: DateTimePickerEvent, d?: Date) => {
      if (e.type === 'set' && d) onPick(d);
    },
  });
}

function Field({ label, text, onPress }: { label?: string; text: string; onPress(): void }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4, flex: 1 }}>
      {label ? <T muted style={{ fontSize: 13 }}>{label}</T> : null}
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={{ borderWidth: 1, borderColor: t.border, backgroundColor: t.surface, borderRadius: 8, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}
      >
        <T numberOfLines={1}>{text}</T>
      </Pressable>
    </View>
  );
}

/** Calendar date field; iOS falls back to the inline picker. */
export function DateField({ label, value, onChange }: { label?: string; value: CivilDate | null; onChange(d: CivilDate): void }) {
  const [iosOpen, setIosOpen] = useState(false);
  const cur = value ? new Date(value.year, value.month - 1, value.day) : new Date(1990, 0, 1);
  const pick = (d: Date) => onChange({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() });
  return (
    <>
      <Field label={label} text={value ? isoOf(value) : '—'} onPress={() => (Platform.OS === 'android' ? openPicker('date', cur, pick) : setIosOpen(true))} />
      {iosOpen && (
        <DateTimePicker value={cur} mode="date" onChange={(_, d) => { setIosOpen(false); if (d) pick(d); }} />
      )}
    </>
  );
}

export function TimeField({ label, value, onChange }: { label?: string; value: { hour: number; minute: number } | null; onChange(v: { hour: number; minute: number }): void }) {
  const [iosOpen, setIosOpen] = useState(false);
  const cur = new Date(2000, 0, 1, value?.hour ?? 12, value?.minute ?? 0);
  const pick = (d: Date) => onChange({ hour: d.getHours(), minute: d.getMinutes() });
  return (
    <>
      <Field label={label} text={value ? `${pad(value.hour)}:${pad(value.minute)}` : '—'} onPress={() => (Platform.OS === 'android' ? openPicker('time', cur, pick) : setIosOpen(true))} />
      {iosOpen && (
        <DateTimePicker value={cur} mode="time" is24Hour onChange={(_, d) => { setIosOpen(false); if (d) pick(d); }} />
      )}
    </>
  );
}

export function DateNav({ date, onChange, today }: { date: CivilDate; onChange(d: CivilDate): void; today(): CivilDate }) {
  const { tr } = useSettings();
  return (
    <View style={styles.row}>
      <Button secondary title="‹" onPress={() => onChange(addDays(date, -1))} />
      <DateField value={date} onChange={onChange} />
      <Button secondary title="›" onPress={() => onChange(addDays(date, 1))} />
      <Button secondary title={tr.t('today')} onPress={() => onChange(today())} />
    </View>
  );
}

export function CityField({ label, value, onChange, locate }: { label?: string; value: City | null; onChange(c: City): void; locate?: boolean }) {
  const { tr } = useSettings();
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<CityIndex | null>(null);
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (open && !index) loadCities().then(setIndex);
  }, [open, index]);

  const choose = (c: City) => {
    onChange(c);
    setOpen(false);
    setQuery('');
  };

  const useLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const idx = index ?? (await loadCities());
      setIndex(idx);
      const near = idx.nearest(pos.coords.latitude, pos.coords.longitude);
      if (near) choose({ ...near, latitude: +pos.coords.latitude.toFixed(4), longitude: +pos.coords.longitude.toFixed(4) });
    } catch {
      /* location unavailable: user can still search */
    } finally {
      setLocating(false);
    }
  };

  const results = index && query ? index.search(query, 20) : [];

  return (
    <View style={{ gap: 4 }}>
      <Field label={label} text={value ? cityLabel(value) : tr.t('searchCity')} onPress={() => setOpen(true)} />
      {value ? <T muted style={{ fontSize: 12 }}>{`${value.latitude.toFixed(2)}°, ${value.longitude.toFixed(2)}° · ${value.timezone}`}</T> : null}
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, paddingTop: 48, gap: 12 }}>
          <View style={styles.row}>
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder={tr.t('searchCity')}
              placeholderTextColor={t.muted}
              style={{ flex: 1, borderWidth: 1, borderColor: t.border, borderRadius: 8, paddingHorizontal: 12, minHeight: 44, color: t.text, backgroundColor: t.surface }}
            />
            <Button secondary title="✕" onPress={() => setOpen(false)} />
          </View>
          {locate && <Button secondary title={locating ? tr.t('locating') : tr.t('useMyLocation')} onPress={useLocation} disabled={locating} />}
          {!index && <T muted>{tr.t('loading')}</T>}
          <FlatList
            data={results}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(c) => `${c.name}-${c.latitude}-${c.longitude}`}
            renderItem={({ item }) => (
              <Pressable onPress={() => choose(item)} style={[styles.tableRow, { borderColor: t.border, paddingVertical: 12 }]}>
                <T style={{ fontWeight: '600' }}>{item.name}</T>
                <T muted style={{ flex: 1 }} numberOfLines={1}>
                  {[item.region, item.countryName].filter(Boolean).join(', ')}
                </T>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}
