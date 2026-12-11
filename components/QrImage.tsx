import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { colors, radius } from '@/constants/theme';

export function QrImage({
  value, size = 200, dark = '#040B16', light = '#FFFFFF',
}: { value: string; size?: number; dark?: string; light?: string }) {
  return (
    <View style={[styles.wrap, { backgroundColor: light, borderRadius: radius.md, padding: Math.max(8, size * 0.06) }]}>
      <QRCode
        value={value}
        size={size}
        color={dark}
        backgroundColor={light}
        ecl="M"
        quietZone={2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
});
