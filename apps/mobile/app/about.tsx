import { Linking, Text } from 'react-native';
import { Card, Screen, T } from '@/components/ui';
import { useSettings } from '@/settings';
import { useTheme } from '@/theme';

const CREDITS = [
  { name: 'Astronomy Engine v2.1.19', author: 'Don Cross', licence: 'MIT', url: 'https://github.com/cosinekitty/astronomy' },
  { name: 'GeoNames city data', author: 'GeoNames.org', licence: 'CC BY 4.0', url: 'https://www.geonames.org/' },
];

export default function AboutScreen() {
  const { tr } = useSettings();
  const th = useTheme();
  return (
    <Screen>
      <Card title={tr.t('about')}>
        <T>{tr.t('aboutText')}</T>
        <T>{tr.t('privacy')}</T>
      </Card>
      <Card title={tr.t('attributions')}>
        {CREDITS.map((c) => (
          <T key={c.name}>
            <Text accessibilityRole="link" style={{ color: th.accent }} onPress={() => Linking.openURL(c.url)}>
              {c.name}
            </Text>
            {` — ${c.author} (${c.licence})`}
          </T>
        ))}
        <T muted style={{ fontSize: 13 }}>
          City names, coordinates and time zones are from GeoNames (geonames.org), licensed under Creative Commons Attribution 4.0.
        </T>
      </Card>
    </Screen>
  );
}
