import React from 'react';
import { Modal as RNModal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { colors, font, radius, shadow, spacing } from '@/constants/theme';

export function Modal({
  visible, onClose, title, subtitle, children, footer, wide,
}: {
  visible: boolean; onClose: () => void; title: string; subtitle?: string;
  children: React.ReactNode; footer?: React.ReactNode; wide?: boolean;
}) {
  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, wide && { maxWidth: 760 }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable onPress={onClose} style={styles.close}>
              <X color={colors.muted} size={20} />
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 560 }} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(2,7,14,0.82)', justifyContent: 'center', alignItems: 'center', padding: spacing.lg,
  },
  sheet: {
    width: '100%', maxWidth: 580, backgroundColor: colors.surface, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.border, ...shadow.card,
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start', padding: spacing.xl,
    borderBottomWidth: 1, borderBottomColor: colors.borderSoft, gap: 12,
  },
  title: { color: colors.white, fontSize: 19, fontWeight: font.bold },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  close: {
    width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.border,
  },
  body: { padding: spacing.xl, gap: spacing.lg },
  footer: {
    flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: spacing.lg,
    borderTopWidth: 1, borderTopColor: colors.borderSoft, flexWrap: 'wrap',
  },
});
