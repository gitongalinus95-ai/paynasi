import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { QrCode } from 'lucide-react-native';
import { colors, font } from '@/constants/theme';

export function Logo({ compact, light }: { compact?: boolean; light?: boolean }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.mark}>
        <QrCode color={colors.navy} size={20} strokeWidth={2.4} />
      </View>
      {!compact ? (
        <View>
          <Text style={[styles.brand, light && { color: colors.navy }]}>
            TECHLABS <Text style={{ color: colors.neonDim }}>FINTECH</Text>
          </Text>
          <Text style={styles.tag}>SCAN. PAY. TRACK.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    width: 38, height: 38, borderRadius: 11, backgroundColor: colors.neon,
    alignItems: 'center', justifyContent: 'center',
  },
  brand: { color: colors.white, fontSize: 14, fontWeight: font.black, letterSpacing: 0.4 },
  tag: { color: colors.muted2, fontSize: 9, fontWeight: font.semi, letterSpacing: 2, marginTop: 2 },
});
