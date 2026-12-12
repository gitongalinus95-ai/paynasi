import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { QrImage } from './QrImage';
import { font, radius, shadow } from '@/constants/theme';

// A PesaQR-style banner: a green "SCAN WITH M-PESA" tab sitting on top of a
// white card that holds a real M-PESA-scannable QR code.
const mpesaGreen = '#16A34A';

export function MpesaQrCard({
  payload, businessName, caption = 'SCAN WITH M-PESA', amountLabel, size,
}: {
  payload: string;
  businessName?: string;
  caption?: string;
  amountLabel?: string;
  size?: number;
}) {
  const { width } = useWindowDimensions();
  const qrSize = size ?? Math.min(230, Math.max(170, width - 200));

  return (
    <View style={styles.wrap}>
      <View style={styles.tab}>
        <Text style={styles.tabText}>{caption}</Text>
      </View>
      <View style={styles.card}>
        <QrImage value={payload} size={qrSize} dark="#0B1B30" light="#FFFFFF" />
        {businessName ? <Text style={styles.business} numberOfLines={1}>{businessName}</Text> : null}
        {amountLabel ? <Text style={styles.amount}>{amountLabel}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 14, ...shadow.card },
  tab: {
    position: 'absolute', top: 0, zIndex: 2, backgroundColor: mpesaGreen,
    borderRadius: radius.sm, paddingHorizontal: 16, paddingVertical: 6,
    borderWidth: 2, borderColor: '#0E7A34',
  },
  tabText: { color: '#FFFFFF', fontSize: 11, fontWeight: font.black, letterSpacing: 1 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: radius.lg, borderWidth: 2, borderColor: mpesaGreen,
    padding: 16, paddingTop: 22, alignItems: 'center', gap: 8,
  },
  business: { color: '#0B1B30', fontSize: 13, fontWeight: font.bold, textAlign: 'center' },
  amount: { color: '#0E7A34', fontSize: 15, fontWeight: font.black },
});
