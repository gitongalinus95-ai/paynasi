import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertTriangle, ArrowRight, CheckCircle2, Landmark, Lock, ShieldCheck, Smartphone, Store } from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/Section';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { PaymentMethod } from '@/lib/types';
import { instructionsFor } from '@/lib/qr';

const METHODS: { key: PaymentMethod; label: string; icon: typeof Store; blurb: string }[] = [
  { key: 'till', label: 'Till Number', icon: Store, blurb: 'Buy Goods & Services at a counter or shop.' },
  { key: 'paybill', label: 'PayBill', icon: Landmark, blurb: 'Pay an invoice or bill with an account reference.' },
  { key: 'pochi', label: 'Pochi la Biashara', icon: Smartphone, blurb: 'Send money to a registered Pochi business number.' },
];

export default function InstructionsScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>('till');

  const sample = method === 'paybill'
    ? { number: '522800 · Acc SAV-INV', instructions: instructionsFor('paybill', { number: '522800', accountRef: 'SAV-INV' } as any) }
    : method === 'pochi'
      ? { number: '0712 345 678', instructions: instructionsFor('pochi', { number: '0712 345 678' } as any) }
      : { number: '8845120', instructions: instructionsFor('till', { number: '8845120' } as any) };

  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <Badge label="PAYMENT INSTRUCTIONS" tone="neon" dot />
          <Text style={styles.title}>How to pay a TechLabs merchant</Text>
          <Text style={styles.sub}>
            Scanned a merchant QR? Here are the general steps for each M-Pesa method. The merchant's page always shows
            their exact number — always confirm the business name before paying.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={[styles.methodTabs, { flexDirection: desktop ? 'row' : 'column' }]}>
            {METHODS.map((m) => (
              <Pressable key={m.key} style={[styles.methodCard, method === m.key && styles.methodCardActive]} onPress={() => setMethod(m.key)}>
                <View style={[styles.methodIcon, method === m.key && { backgroundColor: colors.neon, borderColor: colors.neon }]}>
                  <m.icon color={method === m.key ? colors.navy : colors.neon} size={19} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.methodLabel, method === m.key && { color: colors.neon }]}>{m.label}</Text>
                  <Text style={styles.methodBlurb}>{m.blurb}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <View style={[styles.twoCol, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={{ flex: 1, gap: 14 }}>
              <View style={styles.headRow}>
                <Text style={styles.cardTitle}>{METHODS.find((m) => m.key === method)?.label} — step by step</Text>
                <Badge label={`Example: ${sample.number}`} tone="muted" />
              </View>
              {sample.instructions.map((s, i) => (
                <View key={i} style={styles.stepRow}>
                  <View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View>
                  <Text style={styles.stepText}>{s}</Text>
                </View>
              ))}
              <View style={styles.warnBox}>
                <AlertTriangle color={colors.warning} size={17} />
                <Text style={styles.warnText}>
                  The merchant page never asks for your M-Pesa PIN. If a site or person asks for it, stop — it is fraud.
                </Text>
              </View>
            </Card>

            <View style={{ flex: 1, gap: spacing.lg }}>
              <Card style={{ gap: 12 }}>
                <Text style={styles.cardTitle}>After you pay</Text>
                {[
                  'Keep the M-Pesa confirmation SMS on your phone.',
                  'Give the transaction code to the merchant so they can record it.',
                  'Check that the amount and recipient match what you intended.',
                ].map((t) => (
                  <View key={t} style={styles.checkRow}><CheckCircle2 color={colors.neon} size={14} /><Text style={styles.checkText}>{t}</Text></View>
                ))}
                <Text style={styles.smallText}>
                  TECHLABS FINTECH does not confirm payments automatically. The merchant reconciles the transaction against
                  their own official M-Pesa messages or statement.
                </Text>
              </Card>
              <Card style={styles.safeCard}>
                <ShieldCheck color={colors.neon} size={20} />
                <Text style={styles.safeTitle}>Safe payment habits</Text>
                <Text style={styles.smallText}>Confirm the merchant name on the M-Pesa prompt before entering your PIN. Never send money to a personal number if you expected a till or PayBill.</Text>
              </Card>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="Merchants" title="Want instructions on your own QR?" />
          <Card style={styles.ctaCard}>
            <Lock color={colors.neon} size={22} />
            <View style={{ flex: 1, gap: 4, minWidth: 220 }}>
              <Text style={styles.cardTitle}>Every merchant QR automatically shows the right steps.</Text>
              <Text style={styles.smallText}>
                Generate a QR for your Till, PayBill or Pochi destination and customers will see your business name, the
                exact number, amount entry and clear instructions on their phone.
              </Text>
            </View>
            <Button label="Create merchant QR" rightIcon={<ArrowRight color={colors.navy} size={16} />} onPress={() => router.push('/register')} />
          </Card>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, paddingHorizontal: spacing.xl, paddingVertical: 44, gap: 13, alignItems: 'center' },
  title: { color: colors.white, fontSize: 34, fontWeight: font.black, letterSpacing: -0.8, textAlign: 'center' },
  sub: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: 'center', maxWidth: 700 },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 30, gap: spacing.lg },
  methodTabs: { gap: spacing.md },
  methodCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.md, minWidth: 230 },
  methodCardActive: { borderColor: colors.neon, backgroundColor: 'rgba(61,255,162,0.06)' },
  methodIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  methodLabel: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  methodBlurb: { color: colors.muted2, fontSize: 10, marginTop: 2, lineHeight: 14 },
  twoCol: { gap: spacing.lg, alignItems: 'flex-start' },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  cardTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  stepRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  stepNum: { width: 23, height: 23, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: colors.neon, fontSize: 10, fontWeight: font.bold },
  stepText: { color: colors.text, fontSize: 12.5, lineHeight: 19, flex: 1 },
  warnBox: { flexDirection: 'row', gap: 8, backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.md, alignItems: 'flex-start' },
  warnText: { color: colors.warning, fontSize: 11, lineHeight: 17, flex: 1 },
  checkRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  checkText: { color: colors.muted, fontSize: 12, lineHeight: 18, flex: 1 },
  smallText: { color: colors.muted2, fontSize: 10.5, lineHeight: 16 },
  safeCard: { gap: 8, backgroundColor: colors.neonSoft, borderColor: colors.neonBorder },
  safeTitle: { color: colors.neon, fontSize: 13, fontWeight: font.bold },
  ctaCard: { flexDirection: 'row', gap: 14, alignItems: 'center', flexWrap: 'wrap' },
});
