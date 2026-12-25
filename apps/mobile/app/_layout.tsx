import { Tabs, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LANG_NAMES, LANGS, type UiKey } from '@astro/i18n';
import { ChartIcon, ClockIcon, InfoIcon, RingsIcon, SunIcon } from '@/components/TabIcons';
import { SettingsProvider, useSettings } from '@/settings';
import { useTheme } from '@/theme';

function LangButton() {
  const { lang, setLang, tr } = useSettings();
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={tr.t('language')} onPress={() => setOpen(true)} style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        <Text style={{ color: t.accent, fontSize: 15, fontWeight: '600' }}>{LANG_NAMES[lang]} ▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 32 }} onPress={() => setOpen(false)}>
          <View style={{ backgroundColor: t.surface, borderRadius: 12, paddingVertical: 8 }}>
            {LANGS.map((l) => (
              <Pressable
                key={l}
                accessibilityRole="button"
                onPress={() => {
                  setLang(l);
                  setOpen(false);
                }}
                style={{ paddingVertical: 14, paddingHorizontal: 20, backgroundColor: l === lang ? t.surface2 : 'transparent' }}
              >
                <Text style={{ color: l === lang ? t.accent : t.text, fontSize: 17 }}>{LANG_NAMES[l]}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const ICONS: Record<string, (p: { color: string }) => React.JSX.Element> = {
  index: SunIcon,
  choghadiya: ClockIcon,
  kundli: ChartIcon,
  matching: RingsIcon,
};

/** Material 3 style: the selected tab's icon sits on a soft "pill". */
function TabIcon({ name, color, focused }: { name: string; color: string; focused: boolean }) {
  const t = useTheme();
  const Icon = ICONS[name];
  return (
    <View style={{ width: 60, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.accentSoft : 'transparent' }}>
      <Icon color={color} />
    </View>
  );
}

function AboutButton() {
  const { tr } = useSettings();
  const t = useTheme();
  const router = useRouter();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={tr.t('navAbout')} hitSlop={8} onPress={() => router.push('/about')} style={{ paddingHorizontal: 10, paddingVertical: 8 }}>
      <InfoIcon color={t.muted} />
    </Pressable>
  );
}

function AppTabs() {
  const { tr } = useSettings();
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const header = (title: string, sub?: UiKey) => () => (
    <View>
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '700' }}>{title}</Text>
      {sub ? <Text style={{ color: t.muted, fontSize: 13 }}>{tr.t(sub)}</Text> : null}
    </View>
  );
  // the tab keeps the short traditional name; the header adds what it means in plain words
  const tab = (name: string, title: string, sub?: UiKey) => (
    <Tabs.Screen
      name={name}
      options={{
        title,
        headerTitle: header(title, sub),
        tabBarIcon: ({ color, focused }) => <TabIcon name={name} color={String(color)} focused={focused} />,
      }}
    />
  );
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerStyle: { backgroundColor: t.surface },
        headerTintColor: t.text,
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <AboutButton />
            <LangButton />
          </View>
        ),
        tabBarStyle: {
          backgroundColor: t.surface,
          borderTopColor: t.border,
          height: 72 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
        },
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600', marginTop: 4 },
        tabBarItemStyle: { paddingHorizontal: 2 },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      {tab('index', tr.t('navPanchang'), 'navPanchangSub')}
      {tab('choghadiya', tr.t('navChoghadiya'), 'navChoghadiyaSub')}
      {tab('kundli', tr.t('navKundli'), 'navKundliSub')}
      {tab('matching', tr.t('navMatching'), 'navMatchingSub')}
      <Tabs.Screen
        name="about"
        options={{
          href: null, // reached from the (i) button in the header, not the tab bar
          title: tr.t('navAbout'),
          headerTitle: header(tr.t('navAbout')),
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={() => router.back()} style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
              <Text style={{ color: t.text, fontSize: 22 }}>←</Text>
            </Pressable>
          ),
          headerRight: () => <LangButton />,
        }}
      />
    </Tabs>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <StatusBar style="auto" />
        <AppTabs />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
