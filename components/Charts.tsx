import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius } from '@/constants/theme';
import { formatKES } from '@/lib/format';

export function BarChart({ data, height = 120 }: { data: { label: string; amount: number }[]; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.amount));
  return (
    <View style={styles.barWrap}>
      {data.map((d, i) => {
        const h = max === 0 ? 4 : Math.max(4, (d.amount / max) * height);
        return (
          <View key={`${d.label}-${i}`} style={styles.barCol}>
            <Text style={styles.barValue}>{d.amount > 0 ? formatKES(d.amount, true).replace('KES ', '') : ''}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { height: h, backgroundColor: i === data.length - 1 ? colors.neon : colors.neonDim }]} />
            </View>
            <Text style={styles.barLabel}>{d.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function MethodBreakdown({ 
  data, 
}: { data: { label: string; amount: number; count: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.amount, 0);
  return (
    <View style={{ gap: 14 }}>
      {data.map((d) => {
        const pct = total > 0 ? (d.amount / total) * 100 : 0;
        return (
          <View key={d.label} style={{ gap: 7 }}>
            <View style={styles.mbRow}>
              <View style={styles.mbLeft}>
                <View style={[styles.dot, { backgroundColor: d.color }]} />
                <Text style={styles.mbLabel}>{d.label}</Text>
                <Text style={styles.mbCount}>· {d.count} tx</Text>
              </View>
              <Text style={styles.mbAmount}>{formatKES(d.amount)}</Text>
            </View>
            <View style={styles.mbTrack}>
              <View style={[styles.mbFill, { width: `${Math.max(pct, 2)}%`, backgroundColor: d.color }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function Donut({ 
  segments, centerLabel, centerValue,
}: { segments: { value: number; color: string }[]; centerLabel: string; centerValue: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <View style={styles.donutWrap}>
      <View style={styles.donutRing}>
        <View style={[styles.donutSegment, { borderColor: segments[0]?.color ?? colors.neon, transform: [{ rotate: '0deg' }] }]} />
        <View style={styles.donutHole}>
          <Text style={styles.donutValue}>{centerValue}</Text>
          <Text style={styles.donutLabel}>{centerLabel}</Text>
        </View>
      </View>
      <View style={styles.donutLegend}>
        {segments.map((s, i) => (
          <View key={i} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={styles.legendText}>{Math.round((s.value / total) * 100)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, justifyContent: 'space-between' },
  barCol: { flex: 1, alignItems: 'center', gap: 6 },
  barValue: { color: colors.muted2, fontSize: 9, fontWeight: font.semi },
  barTrack: {
    width: '100%', maxWidth: 46, height: 120, justifyContent: 'flex-end',
    backgroundColor: colors.navy2, borderRadius: radius.sm, overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: radius.sm },
  barLabel: { color: colors.muted, fontSize: 10, fontWeight: font.medium },
  mbRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mbLeft: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  mbLabel: { color: colors.text, fontSize: 12, fontWeight: font.medium },
  mbCount: { color: colors.muted2, fontSize: 11 },
  mbAmount: { color: colors.white, fontSize: 12, fontWeight: font.bold },
  mbTrack: { height: 7, backgroundColor: colors.navy2, borderRadius: 4, overflow: 'hidden' },
  mbFill: { height: 7, borderRadius: 4 },
  donutWrap: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  donutRing: {
    width: 120, height: 120, borderRadius: 60, borderWidth: 16, borderColor: colors.neon,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.navy2,
  },
  donutSegment: { position: 'absolute' },
  donutHole: { alignItems: 'center' },
  donutValue: { color: colors.white, fontSize: 17, fontWeight: font.black },
  donutLabel: { color: colors.muted2, fontSize: 8, textAlign: 'center' },
  donutLegend: { gap: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { color: colors.muted, fontSize: 11 },
});
