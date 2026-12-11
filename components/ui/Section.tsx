import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '@/constants/theme';

export function SectionHeading({
  eyebrow, title, subtitle, right, center,
}: {
  eyebrow?: string; title: string; subtitle?: string; right?: React.ReactNode; center?: boolean;
}) {
  return (
    <View style={[styles.wrap, center && styles.center]}>
      <View style={styles.left}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
        <Text style={[styles.title, center && { textAlign: 'center' }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, center && { textAlign: 'center' }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.pageHeader}>
      <View style={{ flexShrink: 1 }}>
        <Text style={styles.pageTitle}>{title}</Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.rightRow}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.lg,
    marginBottom: spacing.xl,
    flexWrap: 'wrap',
  },
  center: { justifyContent: 'center' },
  left: { gap: 6, flexShrink: 1, maxWidth: 720 },
  eyebrow: { color: colors.neon, fontSize: 12, fontWeight: font.bold, letterSpacing: 1.5 },
  title: { color: colors.white, fontSize: 26, fontWeight: font.black, letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.lg,
    marginBottom: spacing.xl,
    flexWrap: 'wrap',
  },
  pageTitle: { color: colors.white, fontSize: 27, fontWeight: font.black, letterSpacing: -0.6 },
  pageSubtitle: { color: colors.muted, fontSize: 14, marginTop: 5, lineHeight: 20 },
  rightRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
});
