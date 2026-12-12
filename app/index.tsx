import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Link, useRouter } from 'expo-router';
import {
  ArrowRight, BadgeCheck, BellOff, CheckCircle2, CircleDollarSign, Download, FileSpreadsheet,
  Fingerprint, Lock, QrCode, ReceiptText, ScanLine, ShieldCheck, Smartphone, Sparkles, Store, TrendingUp, Users, Zap,
} from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/Section';
import { QrImage } from '@/components/QrImage';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { PLANS } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { payUrl } from '@/lib/qr';

export default function LandingScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { session } = useApp();

  return (
    <SiteShell>
      <ScrollView>
        <Image
          source={require('../assets/images/backgrounds/onboarding.jpg')}
          style={styles.pageBg}
          resizeMode="cover"
        />
        <View style={styles.heroGlow} />
        <View style={[styles.hero, { flexDirection: desktop ? 'row' : 'column' }]}>
          <View style={styles.heroLeft}>
            <View style={styles.eyebrowRow}>
              <LiveDot />
              <Text style={styles.eyebrow}>Kenya's merchant QR payment information platform</Text>
            </View>
            <Text style={styles.heroTitle}>
              Turn any M-Pesa number into a{' '}
              <Text style={{ color: colors.neon }}>scannable payment point.</Text>
            </Text>
            <Text style={styles.heroSub}>
              PAYNASI generates branded QR codes that point customers straight to your existing Till,
              PayBill or Pochi la Biashara destination — then helps you record and reconcile every payment.
              No Daraja API. No API keys. No money held.
            </Text>

            <View style={[styles.heroActions, { flexDirection: desktop ? 'row' : 'column' }]}>
              <Button
                label={session ? 'Open dashboard' : 'Create merchant account'}
                size="lg"
                icon={<Store color={colors.navy} size={18} />}
                rightIcon={<ArrowRight color={colors.navy} size={18} />}
                onPress={() => router.push(session ? '/dashboard' : '/register')}
                style={desktop ? { paddingHorizontal: 26 } : undefined}
                fullWidth={!desktop}
              />
              <Button
                label="Explore demo mode"
                size="lg"
                variant="secondary"
                icon={<Sparkles color={colors.warning} size={18} />}
                onPress={() => router.push('/demo')}
                fullWidth={!desktop}
              />
            </View>

            <View style={styles.heroTrust}>
              {[
                { icon: Fingerprint, label: 'Never asks for PINs' },
                { icon: BellOff, label: 'No Safaricom API access' },
                { icon: Lock, label: 'Funds stay with you' },
              ].map(({ icon: Icon, label }) => (
                <View key={label} style={styles.trustPill}>
                  <Icon color={colors.neon} size={14} />
                  <Text style={styles.trustPillText}>{label}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.heroRight}>
            <View style={styles.phoneFrame}>
              <View style={styles.phoneTop}>
                <Text style={{ fontSize: 20 }}>🍲</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.phoneStore}>Mama Njeri's Kitchen</Text>
                  <Text style={styles.phoneMeta}>Sample merchant · Demo Mode</Text>
                </View>
                <View style={styles.demoChip}><Text style={styles.demoChipText}>DEMO</Text></View>
              </View>
              <View style={styles.qrPanel}>
                <QrImage value={payUrl('TLF-DEMO01')} size={desktop ? 178 : 160} />
                <Text style={styles.qrCaption}>Scan to pay with M-Pesa</Text>
                <Text style={styles.qrPay}>Till 5522114</Text>
              </View>
              <View style={styles.phoneFoot}>
                <View style={styles.phoneRow}>
                  <Smartphone color={colors.neon} size={14} />
                  <Text style={styles.phoneRowText}>Opens your own M-Pesa app</Text>
                </View>
                <View style={styles.phoneRow}>
                  <ShieldCheck color={colors.neon} size={14} />
                  <Text style={styles.phoneRowText}>We never request your PIN</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsStrip}>
          <View style={styles.statsInner}>
            {[
              ['3', 'Payment destinations', 'Till · PayBill · Pochi'],
              ['100%', 'Kenya-ready', 'M-Pesa first workflows'],
              ['0', 'Funds held', 'Settlement goes direct'],
              ['A4 / A5', 'Print-ready posters', 'Counter & wall formats'],
            ].map(([value, label, sub]) => (
              <View key={label} style={styles.statItem}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={styles.statSub}>{sub}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading
            center
            eyebrow="Built for Kenyan merchants"
            title="Everything you need to get paid by QR"
            subtitle="From generating your first till QR to reconciling daily collections, PAYNASI keeps the whole flow in one clean, mobile-first dashboard."
          />
          <View style={styles.grid}>
            {[
              { icon: QrCode, title: 'QR generator', text: 'Create separate Till, PayBill, Pochi and general business QR codes with your logo and branding.' },
              { icon: ScanLine, title: 'Customer scan page', text: 'Customers see your business, the exact number, amount entry and clear instructions to pay in their own M-Pesa app.' },
              { icon: ReceiptText, title: 'Payment records', text: 'Record transaction codes manually, add customer references and mark records as verified after checking your M-Pesa statement.' },
              { icon: TrendingUp, title: 'Live analytics', text: 'Daily, weekly and monthly collections, method breakdowns and a dashboard built for phone-first merchants.' },
              { icon: Download, title: 'PDF, PNG & Excel', text: 'Download QR codes, print A4/A5/counter posters and export payment records for your bookkeeper or accountant.' },
              { icon: Users, title: 'Admin console', text: 'Manage real and demo vendors, QR codes, subscriptions, support tickets and suspensions — with environments kept separate.' },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} style={styles.featureCard}>
                <View style={styles.featureIcon}><Icon color={colors.neon} size={20} /></View>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureText}>{text}</Text>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading
            eyebrow="Two clear modes"
            title="Demo for the pitch. Real for the business."
            subtitle="The same powerful tools run in two strictly separate environments, so presentations never mix with live merchant records."
          />
          <View style={[styles.modeRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={styles.modeCard}>
              <Badge label="DEMO MODE" tone="demo" />
              <Text style={styles.modeTitle}>For demos & investors</Text>
              <Text style={styles.modeText}>Sample merchants, simulated scan journeys, fake successful, failed, pending and cancelled payments, and DEMO-watermarked receipts.</Text>
              <View style={styles.modeList}>
                {['Pre-seeded sample merchants', 'Simulated payment journeys', 'Watermarked demo receipts', 'Safe pitch analytics'].map((t) => (
                  <View key={t} style={styles.checkRow}><CheckCircle2 color={colors.warning} size={15} /><Text style={styles.checkText}>{t}</Text></View>
                ))}
              </View>
              <Button label="Enter demo dashboard" variant="demo" onPress={() => router.push('/demo')} />
            </Card>
            <Card style={[styles.modeCard, { borderColor: colors.neonBorder }]}>
              <Badge label="REAL MODE" tone="neon" />
              <Text style={styles.modeTitle}>For real businesses</Text>
              <Text style={styles.modeText}>Register your genuine Till, PayBill or Pochi details, generate real QR codes and keep authentic payment records for your business.</Text>
              <View style={styles.modeList}>
                {['Real merchant accounts', 'Genuine M-Pesa destinations', 'Printable branded QR posters', 'Exportable payment records'].map((t) => (
                  <View key={t} style={styles.checkRow}><CheckCircle2 color={colors.neon} size={15} /><Text style={styles.checkText}>{t}</Text></View>
                ))}
              </View>
              <Button label="Register a real business" onPress={() => router.push('/register')} />
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading
            eyebrow="How it works"
            title="Three steps from till number to scannable QR"
          />
          <View style={[styles.stepsRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            {[
              { n: '01', icon: Store, title: 'Register your business', text: 'Add your business profile and genuine M-Pesa Till, PayBill or Pochi destination. You can hold several destinations per account.' },
              { n: '02', icon: QrCode, title: 'Generate & print QR codes', text: 'Create a QR per destination or one general business QR. Download PNG or PDF, or print A4, A5 and counter posters with your logo.' },
              { n: '03', icon: CircleDollarSign, title: 'Record & reconcile', text: 'Customers pay straight to your M-Pesa number. Record their transaction codes, then mark records verified after checking official M-Pesa messages.' },
            ].map(({ n, icon: Icon, title, text }) => (
              <Card key={n} style={styles.stepCard}>
                <Text style={styles.stepN}>{n}</Text>
                <View style={styles.featureIcon}><Icon color={colors.neon} size={20} /></View>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureText}>{text}</Text>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.pricingSection}>
          <SectionHeading center eyebrow="Subscriptions" title="Simple plans that grow with your shop" />
          <View style={[styles.pricingRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            {PLANS.map((plan, i) => (
              <Card key={plan.name} style={[styles.priceCard, i === 1 && { borderColor: colors.neonBorder }]}>
                {i === 1 ? <Badge label="MOST POPULAR" tone="neon" /> : <View style={{ height: 24 }} />}
                <Text style={styles.priceName}>{plan.name}</Text>
                <Text style={styles.priceValue}>{plan.price}</Text>
                <View style={styles.priceList}>
                  {plan.features.map((f) => (
                    <View key={f} style={styles.checkRow}><CheckCircle2 color={colors.neon} size={15} /><Text style={styles.checkText}>{f}</Text></View>
                  ))}
                </View>
                <Button label={i === 0 ? 'Start free' : 'Choose plan'} variant={i === 1 ? 'primary' : 'secondary'} onPress={() => router.push('/register')} />
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.disclaimer}>
          <View style={styles.disclaimerInner}>
            <ShieldCheck color={colors.neon} size={22} />
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={styles.disclaimerTitle}>What PAYNASI is — and is not</Text>
              <Text style={styles.disclaimerText}>
                We generate QR codes containing merchant payment information and help merchants keep manual payment records.
                Paynasi is not a payment processor, wallet, bank or money-holding intermediary. We do not integrate
                Safaricom Daraja APIs, request M-Pesa credentials, or ask for any customer's M-Pesa PIN. All payments go
                directly to the vendor's existing Safaricom M-Pesa payment destination.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cta}>
          <Text style={styles.ctaTitle}>Ready to make paying you effortless?</Text>
          <Text style={styles.ctaSub}>Create your merchant account, generate your QR in minutes, and start tracking collections today.</Text>
          <View style={[styles.heroActions, { flexDirection: desktop ? 'row' : 'column', justifyContent: 'center' }]}>
            <Button label="Create merchant account" size="lg" icon={<Zap color={colors.navy} size={18} />} onPress={() => router.push('/register')} fullWidth={!desktop} />
            <Button label="Talk to support" size="lg" variant="secondary" onPress={() => router.push('/support')} fullWidth={!desktop} />
          </View>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

function LiveDot() {
  return (
    <View style={styles.liveDotWrap}>
      <View style={styles.liveDot} />
    </View>
  );
}

const styles = StyleSheet.create({
  pageBg: { position: 'absolute', top: 0, left: 0, right: 0, height: 900, opacity: 0.05 },
  heroGlow: {
    position: 'absolute', top: -180, right: -100, width: 560, height: 560, borderRadius: 280,
    backgroundColor: 'rgba(34,197,94,0.09)',
  },
  hero: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl,
    paddingTop: 56, paddingBottom: 48, gap: 44, alignItems: 'center',
  },
  heroLeft: { flex: 1, gap: 20, maxWidth: 640 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  liveDotWrap: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: colors.neonSoft,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.neonBorder,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.neon },
  eyebrow: { color: colors.muted, fontSize: 12, fontWeight: font.semi, letterSpacing: 0.3 },
  heroTitle: { color: colors.white, fontSize: 44, lineHeight: 50, fontWeight: font.black, letterSpacing: -1.2 },
  heroSub: { color: colors.muted, fontSize: 15, lineHeight: 24, maxWidth: 580 },
  heroActions: { gap: 12, alignItems: 'center', flexWrap: 'wrap' },
  heroTrust: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  trustPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 7,
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  trustPillText: { color: colors.muted, fontSize: 11, fontWeight: font.medium },
  heroRight: { alignItems: 'center' },
  phoneFrame: {
    width: 320, backgroundColor: colors.surface, borderRadius: 30, borderWidth: 1,
    borderColor: colors.border, padding: 18, gap: 16, shadowColor: colors.neon,
    shadowOpacity: 0.16, shadowRadius: 40, shadowOffset: { width: 0, height: 20 }, elevation: 10,
  },
  phoneTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  phoneStore: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  phoneMeta: { color: colors.muted2, fontSize: 10, marginTop: 2 },
  demoChip: { backgroundColor: colors.warning, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  demoChipText: { color: '#231A03', fontSize: 9, fontWeight: font.black, letterSpacing: 1 },
  qrPanel: {
    alignItems: 'center', gap: 10, backgroundColor: colors.surfaceAlt, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.borderSoft, paddingVertical: 18,
  },
  qrCaption: { color: colors.neon, fontSize: 12, fontWeight: font.bold },
  qrPay: { color: colors.white, fontSize: 14, fontWeight: font.black, letterSpacing: 0.3 },
  phoneFoot: { gap: 8 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phoneRowText: { color: colors.muted, fontSize: 11 },
  statsStrip: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.navy2 },
  statsInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.xl,
    flexDirection: 'row', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between',
  },
  statItem: { flex: 1, minWidth: 140, gap: 4 },
  statValue: { color: colors.neon, fontSize: 26, fontWeight: font.black, letterSpacing: -0.5 },
  statLabel: { color: colors.white, fontSize: 13, fontWeight: font.semi },
  statSub: { color: colors.muted2, fontSize: 11 },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 44 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  featureCard: { flex: 1, minWidth: 280, gap: 10, maxWidth: 420 },
  featureIcon: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  featureTitle: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  featureText: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  modeRow: { gap: spacing.lg },
  modeCard: { flex: 1, gap: 14, minWidth: 300 },
  modeTitle: { color: colors.white, fontSize: 20, fontWeight: font.black },
  modeText: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  modeList: { gap: 9, marginVertical: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  checkText: { color: colors.text, fontSize: 13, flexShrink: 1 },
  stepsRow: { gap: spacing.lg },
  stepCard: { flex: 1, gap: 10, minWidth: 280, position: 'relative', overflow: 'hidden' },
  stepN: { position: 'absolute', top: 12, right: 18, color: 'rgba(34,197,94,0.18)', fontSize: 46, fontWeight: font.black },
  pricingSection: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 44,
    borderTopWidth: 1, borderTopColor: colors.borderSoft,
  },
  pricingRow: { gap: spacing.lg, alignItems: 'stretch' },
  priceCard: { flex: 1, gap: 12, minWidth: 260 },
  priceName: { color: colors.white, fontSize: 18, fontWeight: font.bold },
  priceValue: { color: colors.neon, fontSize: 28, fontWeight: font.black, letterSpacing: -0.5 },
  priceList: { gap: 9, marginVertical: 6, flex: 1 },
  disclaimer: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 24 },
  disclaimerInner: {
    flexDirection: 'row', gap: 14, backgroundColor: colors.surface, borderWidth: 1,
    borderColor: colors.borderSoft, borderRadius: radius.lg, padding: spacing.xl,
  },
  disclaimerTitle: { color: colors.white, fontSize: 14, fontWeight: font.bold },
  disclaimerText: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  cta: {
    maxWidth, width: '100%', alignSelf: 'center', alignItems: 'center', gap: 14,
    paddingHorizontal: spacing.xl, paddingVertical: 56,
  },
  ctaTitle: { color: colors.white, fontSize: 30, fontWeight: font.black, textAlign: 'center', letterSpacing: -0.6 },
  ctaSub: { color: colors.muted, fontSize: 14, textAlign: 'center', maxWidth: 560, lineHeight: 21 },
});
