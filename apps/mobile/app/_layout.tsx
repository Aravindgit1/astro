import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LANG_NAMES, LANGS, type UiKey } from '@astro/i18n';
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

const ICONS: Record<string, string> = { index: '☀', choghadiya: '◷', kundli: '◇', matching: '⚭', about: 'ⓘ' };

function AppTabs() {
  const { tr } = useSettings();
  const t = useTheme();
  // the tab keeps the short traditional name; the header adds what it means in plain words
  const tab = (name: string, title: string, sub?: UiKey) => (
    <Tabs.Screen
      name={name}
      options={{
        title,
        headerTitle: () => (
          <View>
            <Text style={{ color: t.text, fontSize: 18, fontWeight: '600' }}>{title}</Text>
            {sub ? <Text style={{ color: t.muted, fontSize: 12 }}>{tr.t(sub)}</Text> : null}
          </View>
        ),
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>{ICONS[name]}</Text>,
      }}
    />
  );
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.surface },
        headerTintColor: t.text,
        headerRight: () => <LangButton />,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border },
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      {tab('index', tr.t('navPanchang'), 'navPanchangSub')}
      {tab('choghadiya', tr.t('navChoghadiya'), 'navChoghadiyaSub')}
      {tab('kundli', tr.t('navKundli'), 'navKundliSub')}
      {tab('matching', tr.t('navMatching'), 'navMatchingSub')}
      {tab('about', tr.t('navAbout'))}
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
