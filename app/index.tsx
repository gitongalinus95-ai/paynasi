import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight, BellOff, BookOpen, CheckCircle2, CircleDollarSign, Download, Fingerprint,
  LifeBuoy, Lock, LogIn, QrCode, ReceiptText, Scale, ScanLine, ShieldCheck, Smartphone,
  Sparkles, Store, TrendingUp, UserPlus, Users, Zap,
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

type Feature = { icon: any; title: string; sub: string; href: string; accent?: string; tag?: string };

const FEATURES: Feature[] = [
  { icon: Store, title: 'Real Mode', sub: 'Live business tools', href: '/real', accent: colors.neon, tag: 'START' },
  { icon: Sparkles, title: 'Demo Mode', sub: 'Try it with samples', href: '/demo', accent: colors.warning, tag: 'TRY' },
  { icon: QrCode, title: 'QR Generator', sub: 'Till · PayBill · Pochi', href: '/qr', tag: 'CREATE' },
  { icon: Smartphone, title: 'M-PESA QR', sub: 'Scans in the app', href: '/mpesa-qr', tag: 'CREATE' },
  { icon: ScanLine, title: 'Poster Designer', sub: 'A4 · A5 · counter', href: '/poster' },
  { icon: ReceiptText, title: 'Transactions', sub: 'Record & verify', href: '/transactions' },
  { icon: TrendingUp, title: 'Dashboard', sub: 'Live analytics', href: '/dashboard' },
  { icon: Download, title: 'Exports', sub: 'PDF · Excel · CSV', href: '/transactions' },
  { icon: BookOpen, title: 'Payment Steps', sub: 'How each method works', href: '/instructions' },
  { icon: UserPlus, title: 'Create Account', sub: 'Register a business', href: '/register', tag: 'JOIN' },
  { icon: LogIn, title: 'Sign In', sub: 'Merchant & admin', href: '/login' },
  { icon: LifeBuoy, title: 'Support', sub: 'Talk to a human', href: '/support' },
  { icon: Scale, title: 'Licences', sub: 'Protocols & rules', href: '/licenses' },
  { icon: Users, title: 'Admin Portal', sub: 'Separate admin sign-in', href: '/admin.zite' },
];

export default function LandingScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { session } = useApp();

  const cols = width >= 1180 ? 4 : width >= 780 ? 3 : 2;
  const tileBasis = `${100 / cols}%` as const;

  return (
    <SiteShell>
      <ScrollView>
        <View pointerEvents="none" style={styles.pageBgWrap}>
          <Image source={require('../assets/images/backgrounds/onboarding.jpg')} style={styles.pageBg} resizeMode="cover" />
        </View>
        <View pointerEvents="none" style={styles.heroGlow} />

        {/* Compact hero — key actions above the fold */}
        <View style={[styles.hero, { flexDirection: desktop ? 'row' : 'column' }]}>
          <View style={styles.heroLeft}>
            <View style={styles.eyebrowRow}>
              <LiveDot />
              <Text style={styles.eyebrow}>Kenya's merchant QR payment platform</Text>
            </View>
            <Text style={[styles.heroTitle, !desktop && { fontSize: 32, lineHeight: 38 }]}>
              Turn any M-Pesa number into a <Text style={{ color: colors.neon }}>scannable payment point.</Text>
            </Text>
            <Text style={styles.heroSub}>
              Branded QR codes that point straight to your Till, PayBill or Pochi. No Daraja API, no keys, no money held.
            </Text>

            <View style={[styles.heroActions, { flexDirection: desktop ? 'row' : 'column' }]}>
              <Button
                label={session ? 'Open dashboard' : 'Create merchant account'}
                size="lg"
                icon={<Store color={colors.navy} size={17} />}
                rightIcon={<ArrowRight color={colors.navy} size={17} />}
                onPress={() => router.push(session ? '/dashboard' : '/register')}
                fullWidth={!desktop}
              />
              <Button label="Explore demo mode" size="lg" variant="secondary" icon={<Sparkles color={colors.warning} size={17} />} onPress={() => router.push('/demo')} fullWidth={!desktop} />
            </View>

            <View style={styles.heroTrust}>
              {[
                { icon: Fingerprint, label: 'Never asks for PINs' },
                { icon: BellOff, label: 'No Safaricom API' },
                { icon: Lock, label: 'Funds stay with you' },
              ].map(({ icon: Icon, label }) => (
                <View key={label} style={styles.trustPill}>
                  <Icon color={colors.neon} size={13} />
                  <Text style={styles.trustPillText}>{label}</Text>
                </View>
              ))}
            </View>
          </View>

          {desktop ? (
            <View style={styles.heroRight}>
              <View style={styles.phoneFrame}>
                <View style={styles.phoneTop}>
                  <Text style={{ fontSize: 18 }}>🍲</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.phoneStore}>Mama Njeri's Kitchen</Text>
                    <Text style={styles.phoneMeta}>Sample merchant · Demo</Text>
                  </View>
                  <View style={styles.demoChip}><Text style={styles.demoChipText}>DEMO</Text></View>
                </View>
                <View style={styles.qrPanel}>
                  <QrImage value={payUrl('TLF-DEMO01')} size={138} />
                  <Text style={styles.qrCaption}>Scan to pay with M-Pesa</Text>
                  <Text style={styles.qrPay}>Till 5522114</Text>
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {/* EVERYTHING VISIBLE — full feature launcher, no scrolling needed */}
        <View style={styles.launcherSection}>
          <View style={styles.launcherHead}>
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.launcherEyebrow}>EVERY FEATURE, ONE TAP AWAY</Text>
              <Text style={styles.launcherTitle}>The whole platform at a glance</Text>
            </View>
            <Badge label={`${FEATURES.length} tools`} tone="neon" dot />
          </View>

          <View style={styles.tileGrid}>
            {FEATURES.map((f) => (
              <View key={`${f.title}-${f.href}`} style={[styles.tileCell, { flexBasis: tileBasis }]}>
                <Pressable
                  onPress={() => router.push(f.href as any)}
                  style={({ hovered, pressed }: any) => [styles.tile, hovered && styles.tileHover, pressed && { opacity: 0.9 }]}
                >
                  <View style={[styles.tileIcon, f.accent ? { backgroundColor: f.accent } : null]}>
                    <f.icon color={f.accent ? colors.navy : colors.neon} size={18} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.tileTitle} numberOfLines={1}>{f.title}</Text>
                    <Text style={styles.tileSub} numberOfLines={1}>{f.sub}</Text>
                  </View>
                  {f.tag ? <Text style={styles.tileTag}>{f.tag}</Text> : <ArrowRight color={colors.muted2} size={14} />}
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        {/* At-a-glance value strip */}
        <View style={styles.statsStrip}>
          <View style={styles.statsInner}>
            {[
              ['3', 'Payment methods', 'Till · PayBill · Pochi'],
              ['100%', 'Kenya-ready', 'M-Pesa first'],
              ['0', 'Funds held', 'Direct settlement'],
              ['A4/A5', 'Print-ready', 'Counter posters'],
            ].map(([value, label, sub]) => (
              <View key={label} style={styles.statItem}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={styles.statSub}>{sub}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Modes */}
        <View style={styles.section}>
          <SectionHeading eyebrow="Two clear modes" title="Demo for the pitch. Real for the business." />
          <View style={[styles.modeRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={styles.modeCard}>
              <View style={styles.modeTop}>
                <Badge label="DEMO MODE" tone="demo" />
                <Sparkles color={colors.warning} size={16} />
              </View>
              <Text style={styles.modeTitle}>For demos & investors</Text>
              <Text style={styles.modeText}>Sample merchants, simulated journeys and DEMO-watermarked receipts.</Text>
              <View style={styles.modeList}>
                {['Pre-seeded sample merchants', 'Simulated payment journeys', 'Watermarked demo receipts'].map((t) => (
                  <View key={t} style={styles.checkRow}><CheckCircle2 color={colors.warning} size={14} /><Text style={styles.checkText}>{t}</Text></View>
                ))}
              </View>
              <Button label="Enter demo dashboard" variant="demo" onPress={() => router.push('/demo')} />
            </Card>
            <Card style={[styles.modeCard, { borderColor: colors.neonBorder }]}>
              <View style={styles.modeTop}>
                <Badge label="REAL MODE" tone="neon" />
                <ShieldCheck color={colors.neon} size={16} />
              </View>
              <Text style={styles.modeTitle}>For real businesses</Text>
              <Text style={styles.modeText}>Genuine Till, PayBill or Pochi details, real QR codes and authentic records.</Text>
              <View style={styles.modeList}>
                {['Real merchant accounts', 'Genuine M-Pesa destinations', 'Exportable payment records'].map((t) => (
                  <View key={t} style={styles.checkRow}><CheckCircle2 color={colors.neon} size={14} /><Text style={styles.checkText}>{t}</Text></View>
                ))}
              </View>
              <Button label="Register a real business" onPress={() => router.push('/register')} />
            </Card>
          </View>
        </View>

        {/* How it works */}
        <View style={styles.section}>
          <SectionHeading eyebrow="How it works" title="Three steps to a scannable QR" />
          <View style={[styles.stepsRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            {[
              { n: '01', icon: Store, title: 'Register', text: 'Add your business and M-Pesa destinations.' },
              { n: '02', icon: QrCode, title: 'Generate', text: 'Create, brand and print your QR codes.' },
              { n: '03', icon: CircleDollarSign, title: 'Reconcile', text: 'Record codes and mark records verified.' },
            ].map(({ n, icon: Icon, title, text }) => (
              <Card key={n} style={styles.stepCard}>
                <Text style={styles.stepN}>{n}</Text>
                <View style={styles.featureIcon}><Icon color={colors.neon} size={18} /></View>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureText}>{text}</Text>
              </Card>
            ))}
          </View>
        </View>

        {/* Pricing */}
        <View style={styles.pricingSection}>
          <SectionHeading center eyebrow="Subscriptions" title="Simple plans that grow with your shop" />
          <View style={[styles.pricingRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            {PLANS.map((plan, i) => (
              <Card key={plan.name} style={[styles.priceCard, i === 1 && { borderColor: colors.neonBorder }]}>
                {i === 1 ? <Badge label="MOST POPULAR" tone="neon" /> : <View style={{ height: 22 }} />}
                <Text style={styles.priceName}>{plan.name}</Text>
                <Text style={styles.priceValue}>{plan.price}</Text>
                <View style={styles.priceList}>
                  {plan.features.map((f) => (
                    <View key={f} style={styles.checkRow}><CheckCircle2 color={colors.neon} size={14} /><Text style={styles.checkText}>{f}</Text></View>
                  ))}
                </View>
                <Button label={i === 0 ? 'Start free' : 'Choose plan'} variant={i === 1 ? 'primary' : 'secondary'} onPress={() => router.push('/register')} />
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.disclaimer}>
          <View style={styles.disclaimerInner}>
            <ShieldCheck color={colors.neon} size={20} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.disclaimerTitle}>What PAYNASI is — and is not</Text>
              <Text style={styles.disclaimerText}>
                We generate QR codes containing merchant payment information and help merchants keep manual payment records.
                PAYNASI is not a payment processor, wallet, bank or money-holding intermediary. We do not integrate the
                Safaricom Daraja API, request M-Pesa credentials, or ask for any customer's M-Pesa PIN. All payments go
                directly to the merchant's existing Safaricom M-Pesa destination.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cta}>
          <Text style={styles.ctaTitle}>Ready to make paying you effortless?</Text>
          <Text style={styles.ctaSub}>Create your merchant account, generate your QR in minutes, and start tracking collections today.</Text>
          <View style={[styles.heroActions, { flexDirection: desktop ? 'row' : 'column', justifyContent: 'center' }]}>
            <Button label="Create merchant account" size="lg" icon={<Zap color={colors.navy} size={17} />} onPress={() => router.push('/register')} fullWidth={!desktop} />
            <Button label="Talk to support" size="lg" variant="secondary" icon={<LifeBuoy color={colors.neon} size={17} />} onPress={() => router.push('/support')} fullWidth={!desktop} />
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
  pageBgWrap: { position: 'absolute', top: 0, left: 0, right: 0, height: 900 },
  pageBg: { width: '100%', height: '100%', opacity: 0.05 },
  heroGlow: {
    position: 'absolute', top: -200, right: -120, width: 560, height: 560, borderRadius: 280,
    backgroundColor: 'rgba(34,197,94,0.1)',
  },
  hero: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg,
    paddingTop: 30, paddingBottom: 22, gap: 28, alignItems: 'center',
  },
  heroLeft: { flex: 1, gap: 14, maxWidth: 660 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' },
  liveDotWrap: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: colors.neonSoft,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.neonBorder,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.neon },
  eyebrow: { color: colors.muted, fontSize: 11.5, fontWeight: font.semi, letterSpacing: 0.3 },
  heroTitle: { color: colors.white, fontSize: 38, lineHeight: 44, fontWeight: font.black, letterSpacing: -1 },
  heroSub: { color: colors.muted, fontSize: 14, lineHeight: 21, maxWidth: 560 },
  heroActions: { gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  heroTrust: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  trustPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  trustPillText: { color: colors.muted, fontSize: 10.5, fontWeight: font.medium },
  heroRight: { alignItems: 'center' },
  phoneFrame: {
    width: 236, backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1,
    borderColor: colors.border, padding: 14, gap: 12, shadowColor: colors.neon,
    shadowOpacity: 0.18, shadowRadius: 36, shadowOffset: { width: 0, height: 16 }, elevation: 10,
  },
  phoneTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phoneStore: { color: colors.white, fontSize: 12, fontWeight: font.bold },
  phoneMeta: { color: colors.muted2, fontSize: 9, marginTop: 1 },
  demoChip: { backgroundColor: colors.warning, borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 3 },
  demoChipText: { color: '#231A03', fontSize: 8.5, fontWeight: font.black, letterSpacing: 1 },
  qrPanel: {
    alignItems: 'center', gap: 8, backgroundColor: colors.surfaceAlt, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.borderSoft, paddingVertical: 14,
  },
  qrCaption: { color: colors.neon, fontSize: 11, fontWeight: font.bold },
  qrPay: { color: colors.white, fontSize: 12, fontWeight: font.black, letterSpacing: 0.3 },

  launcherSection: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md,
  },
  launcherHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  launcherEyebrow: { color: colors.neon, fontSize: 10.5, fontWeight: font.bold, letterSpacing: 1.4 },
  launcherTitle: { color: colors.white, fontSize: 20, fontWeight: font.black, letterSpacing: -0.4, marginTop: 3 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  tileCell: { paddingHorizontal: 5, paddingBottom: 10 },
  tile: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md,
    paddingHorizontal: 12, paddingVertical: 11, minHeight: 62,
  },
  tileHover: { borderColor: colors.neonBorder, backgroundColor: colors.surfaceAlt, transform: [{ translateY: -2 }] },
  tileIcon: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  tileTitle: { color: colors.white, fontSize: 12.5, fontWeight: font.bold },
  tileSub: { color: colors.muted2, fontSize: 9.5, marginTop: 1 },
  tileTag: { color: colors.neon, fontSize: 8, fontWeight: font.black, letterSpacing: 0.8 },

  statsStrip: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.navy2 },
  statsInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.lg,
    flexDirection: 'row', flexWrap: 'wrap', gap: 18, justifyContent: 'space-between',
  },
  statItem: { flex: 1, minWidth: 130, gap: 3 },
  statValue: { color: colors.neon, fontSize: 22, fontWeight: font.black, letterSpacing: -0.5 },
  statLabel: { color: colors.white, fontSize: 12, fontWeight: font.semi },
  statSub: { color: colors.muted2, fontSize: 10 },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: 34 },
  modeRow: { gap: spacing.md },
  modeCard: { flex: 1, gap: 11, minWidth: 280 },
  modeTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modeTitle: { color: colors.white, fontSize: 18, fontWeight: font.black },
  modeText: { color: colors.muted, fontSize: 12.5, lineHeight: 19 },
  modeList: { gap: 7, marginVertical: 2 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkText: { color: colors.text, fontSize: 12, flexShrink: 1 },
  stepsRow: { gap: spacing.md },
  stepCard: { flex: 1, gap: 8, minWidth: 240, position: 'relative', overflow: 'hidden' },
  stepN: { position: 'absolute', top: 10, right: 16, color: 'rgba(34,197,94,0.16)', fontSize: 40, fontWeight: font.black },
  featureIcon: {
    width: 38, height: 38, borderRadius: 11, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  featureTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  featureText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  pricingSection: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: 34,
    borderTopWidth: 1, borderTopColor: colors.borderSoft,
  },
  pricingRow: { gap: spacing.md, alignItems: 'stretch' },
  priceCard: { flex: 1, gap: 10, minWidth: 250 },
  priceName: { color: colors.white, fontSize: 17, fontWeight: font.bold },
  priceValue: { color: colors.neon, fontSize: 26, fontWeight: font.black, letterSpacing: -0.5 },
  priceList: { gap: 8, marginVertical: 4, flex: 1 },
  disclaimer: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: 18 },
  disclaimerInner: {
    flexDirection: 'row', gap: 12, backgroundColor: colors.surface, borderWidth: 1,
    borderColor: colors.borderSoft, borderRadius: radius.lg, padding: spacing.lg,
  },
  disclaimerTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  disclaimerText: { color: colors.muted, fontSize: 11.5, lineHeight: 18 },
  cta: {
    maxWidth, width: '100%', alignSelf: 'center', alignItems: 'center', gap: 12,
    paddingHorizontal: spacing.lg, paddingVertical: 40,
  },
  ctaTitle: { color: colors.white, fontSize: 26, fontWeight: font.black, textAlign: 'center', letterSpacing: -0.5 },
  ctaSub: { color: colors.muted, fontSize: 13, textAlign: 'center', maxWidth: 540, lineHeight: 20 },
});
