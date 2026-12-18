import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export function Screen({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Card({ title, children, style }: { title?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, style]}>
      {title ? <T style={styles.cardTitle}>{title}</T> : null}
      {children}
    </View>
  );
}

export function T({ children, style, muted, numberOfLines }: { children: ReactNode; style?: StyleProp<TextStyle>; muted?: boolean; numberOfLines?: number }) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ color: muted ? t.muted : t.text, fontSize: 15, lineHeight: 22 }, style]}>
      {children}
    </Text>
  );
}

/** Label / value row; `hint` says what the label means in plain words. */
export function KV({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.kv}>
      <View style={styles.kvLabel}>
        <T muted>{label}</T>
        {hint ? <T muted style={styles.hint}>{hint}</T> : null}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

export function Button({ title, onPress, secondary, disabled }: { title: string; onPress(): void; secondary?: boolean; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { borderColor: t.accent, backgroundColor: secondary ? 'transparent' : t.accent, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={{ color: secondary ? t.accent : t.accentText, fontSize: 15, fontWeight: '600' }}>{title}</Text>
    </Pressable>
  );
}

export function Pill({ text, kind }: { text: string; kind: 'good' | 'neutral' | 'bad' | 'plain' }) {
  const t = useTheme();
  const [fg, bg] =
    kind === 'good' ? [t.good, t.goodBg] : kind === 'bad' ? [t.bad, t.badBg] : kind === 'neutral' ? [t.neutral, t.neutralBg] : [t.muted, t.surface2];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={{ color: fg, fontSize: 13 }}>{text}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { padding: 16, gap: 16, paddingBottom: 40 },
  card: { borderWidth: 1, borderRadius: 10, padding: 14, gap: 8 },
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  kv: { flexDirection: 'row', gap: 12, paddingVertical: 2 },
  kvLabel: { width: 120 },
  hint: { fontSize: 12, lineHeight: 16, opacity: 0.85 },
  btn: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 14, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: StyleSheet.hairlineWidth, gap: 8 },
});

/** Short muted paragraph explaining a screen or a section. */
export function Hint({ children }: { children: ReactNode }) {
  return (
    <T muted style={{ fontSize: 13, lineHeight: 19 }}>
      {children}
    </T>
  );
}
