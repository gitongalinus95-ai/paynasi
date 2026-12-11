import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius } from '@/constants/theme';

type Tone = 'neon' | 'warning' | 'danger' | 'blue' | 'muted' | 'demo';

const tones: Record<Tone, { bg: string; border: string; text: string }> = {
  neon: { bg: colors.neonSoft, border: colors.neonBorder, text: colors.neon },
  warning: { bg: colors.warningSoft, border: 'rgba(255,200,87,0.35)', text: colors.warning },
  danger: { bg: colors.dangerSoft, border: 'rgba(255,92,122,0.35)', text: colors.danger },
  blue: { bg: colors.blueSoft, border: 'rgba(77,163,255,0.35)', text: colors.blue },
  muted: { bg: 'rgba(143,169,192,0.1)', border: colors.border, text: colors.muted },
  demo: { bg: colors.warning, border: colors.warning, text: '#231A03' },
};

export function Badge({ label, tone = 'neon', dot }: { label: string; tone?: Tone; dot?: boolean }) {
  const t = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}>
      {dot ? <View style={[styles.dot, { backgroundColor: t.text }]} /> : null}
      <Text style={[styles.text, { color: t.text }]}>{label}</Text>
    </View>
  );
}

export function statusTone(status: string): Tone {
  switch (status) {
    case 'verified':
    case 'active':
      return 'neon';
    case 'awaiting':
    case 'open':
      return 'warning';
    case 'rejected':
    case 'suspended':
      return 'danger';
    case 'recorded':
    case 'inactive':
      return 'blue';
    default:
      return 'muted';
  }
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 11, fontWeight: font.semi, letterSpacing: 0.2 },
});
