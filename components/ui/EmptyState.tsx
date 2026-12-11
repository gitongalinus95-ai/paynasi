import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '@/constants/theme';

export function EmptyState({
  icon, title, message, action,
}: { icon?: React.ReactNode; title: string; message?: string; action?: React.ReactNode }) {
  return (
    <View style={styles.wrap}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {action ? <View style={{ marginTop: spacing.md }}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 44, paddingHorizontal: 20, gap: 8 },
  icon: {
    width: 56, height: 56, borderRadius: 18, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  title: { color: colors.white, fontSize: 16, fontWeight: font.bold, textAlign: 'center' },
  message: { color: colors.muted, fontSize: 13, textAlign: 'center', maxWidth: 420, lineHeight: 19 },
});
