import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '@/constants/theme';

export function StatCard({
  label, value, sub, icon, accent = colors.neon,
}: {
  label: string; value: string; sub?: string; icon?: React.ReactNode; accent?: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.label}>{label}</Text>
        {icon ? (
          <View style={[styles.icon, { backgroundColor: `${accent}1F`, borderColor: `${accent}40` }]}>{icon}</View>
        ) : null}
      </View>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      {sub ? <Text style={[styles.sub, { color: accent }]}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 160,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.lg,
    gap: 6,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.muted, fontSize: 12, fontWeight: font.semi, letterSpacing: 0.3 },
  icon: { width: 32, height: 32, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  value: { color: colors.white, fontSize: 24, fontWeight: font.black, letterSpacing: -0.5 },
  sub: { fontSize: 12, fontWeight: font.semi },
});
