import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoreVertical } from 'lucide-react-native';
import { colors, font, radius, spacing } from '@/constants/theme';
import { formatDate, formatKES } from '@/lib/format';
import { METHOD_SHORT, STATUS_LABELS, Transaction } from '@/lib/types';
import { Badge, statusTone } from './ui/Badge';

export function TransactionRow({
  tx, onPress, showVendor, compact,
}: { tx: Transaction; onPress?: () => void; showVendor?: string; compact?: boolean }) {
  const status = STATUS_LABELS[tx.status];
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered }: any) => [styles.row, hovered && onPress ? { backgroundColor: colors.surfaceAlt } : null]}
    >
      <View style={styles.main}>
        <View style={styles.codeRow}>
          <Text style={styles.code}>{tx.code}</Text>
          <Badge label={METHOD_SHORT[tx.method]} tone={tx.method === 'paybill' ? 'blue' : tx.method === 'pochi' ? 'warning' : 'muted'} />
          {tx.source === 'demo' ? <Badge label="DEMO" tone="demo" /> : null}
        </View>
        <Text style={styles.desc} numberOfLines={1}>{tx.description || 'Payment record'}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          {formatDate(tx.date)}{tx.customerRef ? ` · ${tx.customerRef}` : ''}{showVendor ? ` · ${showVendor}` : ''}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatKES(tx.amount)}</Text>
        <Badge label={status} tone={statusTone(tx.status)} />
      </View>
      {onPress ? <MoreVertical color={colors.muted2} size={15} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: colors.borderSoft, flexWrap: 'wrap',
  },
  main: { flex: 1, minWidth: 180, gap: 3 },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  code: { color: colors.white, fontSize: 13, fontWeight: font.bold, letterSpacing: 0.3 },
  desc: { color: colors.muted, fontSize: 12 },
  meta: { color: colors.muted2, fontSize: 10 },
  right: { alignItems: 'flex-end', gap: 5 },
  amount: { color: colors.white, fontSize: 14, fontWeight: font.bold },
});
