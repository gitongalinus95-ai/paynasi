import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight, BarChart3, CheckCircle2, CircleSlash, Clock, Coffee, FlaskConical, Play,
  QrCode, ReceiptText, ScanLine, ShoppingBag, Sparkles, XCircle,
} from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/Section';
import { QrImage } from '@/components/QrImage';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { DEMO_CREDENTIALS } from '@/lib/seed';
import { payUrl } from '@/lib/qr';

export default function DemoModeScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { enterDemo, session } = useApp();

  const startDemo = () => {
    enterDemo();
    router.push('/dashboard');
  };

  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <View pointerEvents="none" style={styles.heroBgWrap}>
            <Image source={require('../assets/images/backgrounds/login.jpg')} style={styles.heroBg} resizeMode="cover" />
          </View>
          <View style={styles.heroInner}>
            <View style={styles.heroLeft}>
              <Badge label="DEMO MODE · NO REAL MONEY" tone="demo" />
              <Text style={styles.title}>Pitch the product without touching live money.</Text>
              <Text style={styles.sub}>
                Demo Mode is a complete sandbox. Explore sample merchants, generate sample QR codes, run simulated
                payment journeys and show beautiful DEMO-watermarked receipts and analytics.
              </Text>
              <View style={[styles.actions, { flexDirection: desktop ? 'row' : 'column' }]}>
                <Button label="Enter demo dashboard" variant="demo" size="lg" icon={<Play size={17} color="#231A03" />} onPress={startDemo} fullWidth={!desktop} />
                <Button label="Scan a sample payment QR" size="lg" variant="secondary" icon={<ScanLine color={colors.warning} size={17} />} onPress={() => router.push('/pay/TLF-DEMO01')} fullWidth={!desktop} />
              </View>
              <View style={styles.credBox}>
                <Text style={styles.credTitle}>Demo merchant sign-in</Text>
                <View style={styles.credRow}>
                  <Text style={styles.credLabel}>Email</Text>
                  <Text style={styles.credValue}>{DEMO_CREDENTIALS.email}</Text>
                </View>
                <Text style={styles.credHint}>
                  One tap above signs you into the pre-seeded demo merchant. All records are sample data and every receipt is watermarked DEMO.
                </Text>
              </View>
            </View>

            <View style={styles.previewStack}>
              <Card style={styles.sampleCard}>
                <View style={styles.sampleTop}>
                  <View style={styles.sampleLogo}><Coffee color={colors.warning} size={20} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sampleBiz}>Mama Njeri's Kitchen</Text>
                    <Text style={styles.sampleMeta}>Sample merchant · Ngara, Nairobi</Text>
                  </View>
                  <Badge label="DEMO" tone="demo" />
                </View>
                <View style={styles.sampleQrRow}>
                  <QrImage value={payUrl('TLF-DEMO01')} size={128} />
                  <View style={{ flex: 1, gap: 7 }}>
                    <Text style={styles.sampleLabel}>SCAN TO PAY</Text>
                    <Text style={styles.samplePay}>Till 5522114</Text>
                    <Text style={styles.sampleHint}>Sample destinations only. No money can move.</Text>
                    <View style={styles.sampleStats}>
                      <View><Text style={styles.sampleStatValue}>16</Text><Text style={styles.sampleStatLabel}>demo records</Text></View>
                      <View><Text style={styles.sampleStatValue}>KES 45K</Text><Text style={styles.sampleStatLabel}>sample volume</Text></View>
                    </View>
                  </View>
                </View>
              </Card>

              <Card style={styles.simCard}>
                <Text style={styles.simTitle}>Simulated payment journeys</Text>
                {[
                  { icon: CheckCircle2, label: 'Successful payment', color: colors.neon },
                  { icon: Clock, label: 'Pending payment', color: colors.warning },
                  { icon: XCircle, label: 'Failed payment', color: colors.danger },
                  { icon: CircleSlash, label: 'Cancelled by customer', color: colors.muted },
                ].map(({ icon: Icon, label, color }) => (
                  <View key={label} style={styles.simRow}>
                    <Icon color={color} size={16} />
                    <Text style={styles.simLabel}>{label}</Text>
                    <Text style={[styles.simStatus, { color }]}>simulated</Text>
                  </View>
                ))}
              </Card>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="What's inside" title="A full product walkthrough, safely sandboxed" />
          <View style={styles.grid}>
            {[
              { icon: ShoppingBag, title: 'Sample merchant account', text: 'Mama Njeri\'s Kitchen with a sample Till, PayBill and Pochi destination.' },
              { icon: QrCode, title: 'Sample QR codes', text: 'Generate demo QR codes per method, with branding and downloadable posters.' },
              { icon: ScanLine, title: 'Simulated scanning', text: 'Open the customer payment page and simulate a complete journey end-to-end.' },
              { icon: ReceiptText, title: 'Demo receipts', text: 'Every receipt is clearly watermarked DEMO and cannot be mistaken for a real payment.' },
              { icon: BarChart3, title: 'Sample analytics', text: 'Show daily, weekly and monthly charts with realistic sample collections.' },
              { icon: FlaskConical, title: 'Safe for investors', text: 'Explore every workflow while real merchant data stays completely separate.' },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} style={styles.infoCard}>
                <View style={styles.iconBox}><Icon color={colors.warning} size={20} /></View>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardText}>{text}</Text>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Card style={styles.safetyCard}>
            <View style={styles.safetyIcon}><Sparkles color={colors.warning} size={24} /></View>
            <View style={{ flex: 1, gap: 8, minWidth: 260 }}>
              <Text style={styles.safetyTitle}>Demo Mode ground rules</Text>
              <Text style={styles.safetyText}>
                Never send real money in Demo Mode. The phone numbers, till numbers, PayBill numbers and Pochi numbers
                shown here are samples. Demo transactions can never be mixed into real records, and receipts always
                carry a DEMO watermark. Entering Demo Mode does not create a real merchant account.
              </Text>
            </View>
            <Button label={session ? 'Go to demo dashboard' : 'Start the demo'} variant="demo" onPress={session ? () => router.push('/dashboard') : startDemo} />
          </Card>
        </View>

        <View style={styles.finalCta}>
          <Text style={styles.finalTitle}>Want the real thing for your business?</Text>
          <Text style={styles.finalSub}>Switch to Real Mode and register your genuine M-Pesa destinations. You can hold both environments securely apart.</Text>
          <View style={[styles.actions, { justifyContent: 'center', flexDirection: desktop ? 'row' : 'column' }]}>
            <Button label="Register a real business" size="lg" rightIcon={<ArrowRight color={colors.navy} size={18} />} onPress={() => router.push('/register')} fullWidth={!desktop} />
            <Button label="Compare real vs demo" size="lg" variant="secondary" onPress={() => router.push('/how-it-works')} fullWidth={!desktop} />
          </View>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  heroBgWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  heroBg: { width: '100%', height: '100%', opacity: 0.16 },
  heroInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 48,
    flexDirection: 'row', flexWrap: 'wrap', gap: 40, alignItems: 'center',
  },
  heroLeft: { flex: 1, minWidth: 300, gap: 18, maxWidth: 620 },
  title: { color: colors.white, fontSize: 38, lineHeight: 44, fontWeight: font.black, letterSpacing: -1 },
  sub: { color: colors.muted, fontSize: 15, lineHeight: 24 },
  actions: { gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  credBox: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: 'rgba(255,200,87,0.3)',
    borderRadius: radius.md, padding: spacing.lg, gap: 6,
  },
  credTitle: { color: colors.warning, fontSize: 11, fontWeight: font.bold, letterSpacing: 0.6 },
  credRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  credLabel: { color: colors.muted2, fontSize: 12, width: 44 },
  credValue: { color: colors.white, fontSize: 13, fontWeight: font.semi },
  credHint: { color: colors.muted2, fontSize: 11, lineHeight: 16, marginTop: 2 },
  previewStack: { width: 360, maxWidth: '100%', gap: spacing.lg },
  sampleCard: { gap: 14 },
  sampleTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sampleLogo: {
    width: 38, height: 38, borderRadius: 11, backgroundColor: colors.warningSoft,
    borderWidth: 1, borderColor: 'rgba(255,200,87,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  sampleBiz: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  sampleMeta: { color: colors.muted2, fontSize: 10, marginTop: 2 },
  sampleQrRow: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  sampleLabel: { color: colors.warning, fontSize: 10, fontWeight: font.bold, letterSpacing: 1 },
  samplePay: { color: colors.white, fontSize: 15, fontWeight: font.black },
  sampleHint: { color: colors.muted2, fontSize: 10, lineHeight: 15 },
  sampleStats: { flexDirection: 'row', gap: 18, marginTop: 4 },
  sampleStatValue: { color: colors.neon, fontSize: 15, fontWeight: font.black },
  sampleStatLabel: { color: colors.muted2, fontSize: 9 },
  simCard: { gap: 10 },
  simTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold, marginBottom: 2 },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  simLabel: { color: colors.text, fontSize: 12, flex: 1 },
  simStatus: { fontSize: 10, fontWeight: font.semi },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  infoCard: { flex: 1, minWidth: 260, gap: 10 },
  iconBox: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: colors.warningSoft,
    borderWidth: 1, borderColor: 'rgba(255,200,87,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  cardTitle: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  cardText: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  safetyCard: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, alignItems: 'center', borderColor: 'rgba(255,200,87,0.3)' },
  safetyIcon: {
    width: 50, height: 50, borderRadius: 15, backgroundColor: colors.warningSoft,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,200,87,0.35)',
  },
  safetyTitle: { color: colors.white, fontSize: 18, fontWeight: font.bold },
  safetyText: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  finalCta: { maxWidth, width: '100%', alignSelf: 'center', alignItems: 'center', gap: 14, paddingHorizontal: spacing.xl, paddingVertical: 48 },
  finalTitle: { color: colors.white, fontSize: 28, fontWeight: font.black, textAlign: 'center' },
  finalSub: { color: colors.muted, fontSize: 14, textAlign: 'center', maxWidth: 560, lineHeight: 21 },
});
