import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { choghadiya, civilDateOf, horas, vedicDay, type CivilDate } from '@astro/engine';
import { CityField, DateNav } from '@/components/pickers';
import { Card, Hint, Pill, Screen, styles, T } from '@/components/ui';
import { useNow, useSettings } from '@/settings';
import { useTheme } from '@/theme';

export default function ChoghadiyaScreen() {
  const { tr, city, setCity } = useSettings();
  const th = useTheme();
  const now = useNow();
  const tz = city.timezone;
  const today = () => civilDateOf(new Date(), tz);
  const [date, setDate] = useState<CivilDate>(today);
  useEffect(() => setDate(civilDateOf(new Date(), tz)), [tz]);

  const day = useMemo(() => vedicDay(date, city), [date, city]);
  const slots = useMemo(() => (day ? choghadiya(day) : []), [day]);
  const hora = useMemo(() => (day ? horas(day) : []), [day]);
  const t = (d: Date) => tr.time(d, tz, day?.sunrise);
  const isNow = (s: { start: Date; end: Date }) => s.start <= now && now < s.end;
  const rowStyle = (active: boolean) => [styles.tableRow, { borderColor: th.border }, active && { backgroundColor: th.surface2 }];

  return (
    <Screen>
      <Hint>{tr.t('introChoghadiya')}</Hint>
      <DateNav date={date} onChange={setDate} today={today} />
      <CityField value={city} onChange={setCity} locate />
      {!day ? (
        <Pill kind="neutral" text={tr.t('noSunrise')} />
      ) : (
        <>
          {(['day', 'night'] as const).map((period) => (
            <Card key={period} title={tr.t(period)}>
              {slots
                .filter((s) => s.period === period)
                .map((s) => (
                  <View key={s.start.getTime()} style={rowStyle(isNow(s))}>
                    <T style={{ width: 120 }}>{`${t(s.start)} – ${t(s.end)}`}</T>
                    <T style={{ flex: 1 }}>{tr.n('choghadiya', s.key)}</T>
                    <Pill kind={s.quality} text={isNow(s) ? `${tr.t(s.quality)} · ${tr.t('now')}` : tr.t(s.quality)} />
                  </View>
                ))}
            </Card>
          ))}
          <Card title={tr.t('hora')}>
            {hora.map((h, i) => (
              <View key={h.start.getTime()} style={rowStyle(isNow(h))}>
                <T muted style={{ width: 52 }}>{i < 12 ? tr.t('day') : tr.t('night')}</T>
                <T style={{ width: 120 }}>{`${t(h.start)} – ${t(h.end)}`}</T>
                <T style={{ flex: 1 }}>{tr.n('graha', h.key)}</T>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
