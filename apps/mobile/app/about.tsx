import Constants from 'expo-constants';
import { Linking, Share, Text, View } from 'react-native';
import { APP, SHARE_URL, contactEmail, mailtoLink, wrongTimeReport } from '@astro/data';
import { Button, Card, Screen, T } from '@/components/ui';
import { useSettings } from '@/settings';
import { useTheme } from '@/theme';

const CREDITS = [
  { name: 'Astronomy Engine v2.1.19', author: 'Don Cross', licence: 'MIT', url: 'https://github.com/cosinekitty/astronomy' },
  { name: 'GeoNames city data', author: 'GeoNames.org', licence: 'CC BY 4.0', url: 'https://www.geonames.org/' },
];

const VERSION = Constants.expoConfig?.version ?? APP.version;

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Opens a link; ignores the error when no app can handle it (e.g. no email app installed). */
const open = (url: string) => Linking.openURL(url).catch(() => {});

export default function AboutScreen() {
  const { tr, city } = useSettings();
  const th = useTheme();

  const share = () =>
    Share.share({ title: APP.name, message: `${tr.t('shareText')} ${APP.name} ${SHARE_URL}` }).catch(() => {});

  const report = () =>
    open(
      wrongTimeReport({
        date: today(),
        city: `${city.name}, ${city.region ? `${city.region}, ` : ''}${city.countryName}`,
        platform: 'Android app',
        version: VERSION,
      }),
    );

  const link = (label: string, url: string) => (
    <Text accessibilityRole="link" style={{ color: th.accent, fontSize: 16, paddingVertical: 6 }} onPress={() => open(url)}>
      {label}
    </Text>
  );

  return (
    <Screen>
      <Card title={tr.t('about')}>
        <T>{tr.t('aboutText')}</T>
        <T>{tr.t('privacy')}</T>
      </Card>

      <Card title={tr.t('contact')}>
        <T>{tr.t('contactText')}</T>
        <T muted>{contactEmail()}</T>
        <View style={{ gap: 10, marginTop: 4 }}>
          <Button title={tr.t('emailUs')} onPress={() => open(mailtoLink(APP.name))} />
          <Button title={tr.t('reportWrongTime')} secondary onPress={report} />
          <Button title={tr.t('shareApp')} secondary onPress={share} />
        </View>
      </Card>

      <Card title={tr.t('legal')}>
        {link(tr.t('privacyPolicy'), `${APP.website}/privacy/`)}
        {link(tr.t('terms'), `${APP.website}/terms/`)}
        <T muted style={{ marginTop: 6 }}>
          {`${APP.name} · ${tr.t('version')} ${VERSION} · ${APP.developer}`}
        </T>
      </Card>

      <Card title={tr.t('attributions')}>
        {CREDITS.map((c) => (
          <T key={c.name}>
            <Text accessibilityRole="link" style={{ color: th.accent }} onPress={() => open(c.url)}>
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
