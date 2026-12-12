import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight, BadgeCheck, Building2, CheckCircle2, ClipboardCheck, Download, FileText,
  MapPin, Printer, QrCode, ShieldCheck, Smartphone, Store,
} from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/Section';
import { QrImage } from '@/components/QrImage';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { previewQrValue } from '@/lib/qr';

const REAL_QR = previewQrValue({ businessName: 'Your Business Name', type: 'till', number: '0000000' });

export default function RealModeScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { session, currentVendor } = useApp();
  const realVendor = session?.role === 'vendor' && currentVendor?.mode === 'real';

  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <View pointerEvents="none" style={styles.heroBgWrap}>
            <Image source={require('../assets/images/backgrounds/login.jpg')} style={styles.heroBg} resizeMode="cover" />
          </View>
          <View style={styles.heroInner}>
            <View style={styles.heroLeft}>
              <Badge label="REAL MODE" tone="neon" dot />
              <Text style={styles.title}>For businesses that actually get paid.</Text>
              <Text style={styles.sub}>
                Register your genuine M-Pesa Till, PayBill or Pochi la Biashara details, generate your branded QR,
                print it for the counter, and keep real payment records in one place.
              </Text>
              <View style={[styles.actions, flexDirection(desktop)]}>
                <Button
                  label={realVendor ? 'Go to your dashboard' : 'Create a real merchant account'}
                  size="lg"
                  rightIcon={<ArrowRight color={colors.navy} size={18} />}
                  onPress={() => router.push(realVendor ? '/dashboard' : '/register')}
                  fullWidth={!desktop}
                />
                {!realVendor ? (
                  <Button label="Already registered? Sign in" size="lg" variant="secondary" onPress={() => router.push('/login')} fullWidth={!desktop} />
                ) : null}
              </View>
              <View style={styles.notice}>
                <ShieldCheck color={colors.neon} size={18} />
                <Text style={styles.noticeText}>
                  Real Mode never requests your M-Pesa PIN, API credentials or Daraja access. Your money and your
                  M-Pesa relationship stay entirely with you.
                </Text>
              </View>
            </View>

            <Card style={styles.posterPreview}>
              <View style={styles.posterTop}>
                <Text style={styles.posterBrand}>PAYNASI <Text style={{ color: colors.neon }}>FINTECH</Text></Text>
                <Badge label="PRINT READY" tone="neon" />
              </View>
              <View style={styles.posterBody}>
                <Text style={styles.posterLogo}>🏪</Text>
                <Text style={styles.posterBiz}>Your Business Name</Text>
                <Text style={styles.posterCaption}>Scan to pay with M-Pesa</Text>
                <QrImage value={REAL_QR} size={160} />
                <Text style={styles.posterPay}>Till 0000000</Text>
                <Text style={styles.posterRef}>Merchant Ref · TLF-XXXXXX</Text>
              </View>
              <Text style={styles.posterFoot}>Download PNG · PDF · A4/A5/Counter posters</Text>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="Before you start" title="What you'll need to register" />
          <View style={styles.grid}>
            {[
              { icon: Store, title: 'Business details', text: 'Business name, category, county, physical location and an optional logo or emoji mark for your QR posters.' },
              { icon: Building2, title: 'Payment destinations', text: 'Your actual Till number, PayBill number with account reference, or registered Pochi la Biashara phone number.' },
              { icon: MapPin, title: 'Contact information', text: 'A phone number and email you can access. Email is used to sign in to your merchant dashboard.' },
              { icon: Smartphone, title: 'Your own phone', text: 'You will test-scan your QR and confirm it opens your payment page with the right M-Pesa details.' },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} style={styles.infoCard}>
                <View style={styles.iconBox}><Icon color={colors.neon} size={20} /></View>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardText}>{text}</Text>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="Three destinations, one account" title="Register every way your customers pay" />
          <View style={styles.methodGrid}>
            {[
              { tag: 'A', title: 'M-Pesa Till Number', body: 'For quick Buy Goods & Services payments at the counter. Add your business name, till number and a payment description.', example: 'Till 8845120 · Counter sales' },
              { tag: 'B', title: 'M-Pesa PayBill', body: 'For invoices and account-based collections. Add your PayBill number plus the account number or reference customers should use.', example: 'PayBill 522800 · Acc SAV-INV' },
              { tag: 'C', title: 'Pochi la Biashara', body: 'For small vendors using a registered Pochi phone number. Customers send directly to the number on your QR.', example: 'Pochi 0712 345 678 · Deliveries' },
            ].map((m) => (
              <Card key={m.tag} style={styles.methodCard}>
                <View style={styles.tagCircle}><Text style={styles.tagText}>{m.tag}</Text></View>
                <Text style={styles.cardTitle}>{m.title}</Text>
                <Text style={styles.cardText}>{m.body}</Text>
                <View style={styles.exampleBox}><Text style={styles.exampleText}>{m.example}</Text></View>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="After registration" title="From account to printed QR in minutes" />
          <View style={[styles.timeline, { flexDirection: desktop ? 'row' : 'column' }]}>
            {[
              { icon: QrCode, step: '1', title: 'Generate your QR', text: 'Pick a destination, add a caption, choose your colours and generate a real QR code.' },
              { icon: Download, step: '2', title: 'Download & print', text: 'Save a PNG for social media, a PDF for your records, or print A4, A5 and counter posters.' },
              { icon: ClipboardCheck, step: '3', title: 'Record payments', text: 'When customers pay, save their M-Pesa code and amount. Mark it verified after checking your statement.' },
              { icon: FileText, step: '4', title: 'Reconcile & export', text: 'Filter by day, week or month and export records to PDF or Excel for your accountant.' },
            ].map(({ icon: Icon, step, title, text }) => (
              <View key={step} style={styles.timelineItem}>
                <View style={styles.iconBox}><Icon color={colors.neon} size={20} /></View>
                <Text style={styles.stepLabel}>STEP {step}</Text>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardText}>{text}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Card style={styles.reconcileCard}>
            <View style={styles.reconcileRow}>
              <View style={{ flex: 1, gap: 12, minWidth: 280 }}>
                <Badge label="HONEST RECONCILIATION" tone="blue" />
                <Text style={styles.reconcileTitle}>You stay in control of verification</Text>
                <Text style={styles.reconcileText}>
                  PAYNASI does not connect to Safaricom to confirm payments. Record the transaction code from
                  the customer's M-Pesa SMS, then mark it as “Verified by merchant” only after you check your official
                  M-Pesa message or statement. That status is your own reconciliation — not independent Safaricom verification.
                </Text>
                <View style={styles.reconcileList}>
                  {['Recorded', 'Awaiting verification', 'Verified by merchant', 'Rejected'].map((s) => (
                    <View key={s} style={styles.reconcileStep}><BadgeCheck color={colors.neon} size={14} /><Text style={styles.reconcileStepText}>{s}</Text></View>
                  ))}
                </View>
              </View>
              <View style={styles.reconcileStat}>
                <Text style={styles.reconcileStatLabel}>Funds held by Paynasi</Text>
                <Text style={styles.reconcileStatValue}>KES 0</Text>
                <Text style={styles.reconcileStatSub}>Every shilling settles directly to your own M-Pesa destination.</Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={styles.finalCta}>
          <Text style={styles.finalTitle}>Your counter is one QR away.</Text>
          <Text style={styles.finalSub}>Set up your real merchant account free. Upgrade only when you need premium poster and export tools.</Text>
          <View style={[styles.actions, { justifyContent: 'center' }, flexDirection(desktop)]}>
            <Button label="Register real business" size="lg" icon={<Store color={colors.navy} size={18} />} onPress={() => router.push('/register')} fullWidth={!desktop} />
            <Button label="Preview demo mode" size="lg" variant="secondary" onPress={() => router.push('/demo')} fullWidth={!desktop} />
          </View>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

function flexDirection(desktop: boolean) {
  return { flexDirection: desktop ? 'row' as const : 'column' as const };
}

const styles = StyleSheet.create({
  hero: { borderBottomWidth: 1, borderBottomColor: colors.borderSoft, backgroundColor: colors.navy2 },
  heroBgWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  heroBg: { width: '100%', height: '100%', opacity: 0.16 },
  heroInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 48,
    flexDirection: 'row', flexWrap: 'wrap', gap: 40, alignItems: 'center',
  },
  heroLeft: { flex: 1, minWidth: 300, gap: 18, maxWidth: 660 },
  title: { color: colors.white, fontSize: 38, lineHeight: 44, fontWeight: font.black, letterSpacing: -1 },
  sub: { color: colors.muted, fontSize: 15, lineHeight: 24 },
  actions: { gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  notice: {
    flexDirection: 'row', gap: 10, backgroundColor: colors.neonSoft, borderWidth: 1,
    borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md, alignItems: 'flex-start',
  },
  noticeText: { color: colors.text, fontSize: 12, lineHeight: 18, flex: 1 },
  posterPreview: { width: 320, gap: 12, backgroundColor: colors.surface },
  posterTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  posterBrand: { color: colors.white, fontSize: 11, fontWeight: font.black, letterSpacing: 0.5 },
  posterBody: { alignItems: 'center', gap: 8, paddingVertical: 10 },
  posterLogo: { fontSize: 30 },
  posterBiz: { color: colors.white, fontSize: 17, fontWeight: font.bold, textAlign: 'center' },
  posterCaption: { color: colors.neon, fontSize: 12, fontWeight: font.semi, marginBottom: 4 },
  posterPay: { color: colors.white, fontSize: 14, fontWeight: font.black },
  posterRef: { color: colors.muted2, fontSize: 10, letterSpacing: 0.5 },
  posterFoot: { color: colors.muted2, fontSize: 10, textAlign: 'center' },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  infoCard: { flex: 1, minWidth: 250, gap: 10 },
  iconBox: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  cardTitle: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  cardText: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  methodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  methodCard: { flex: 1, minWidth: 270, gap: 10 },
  tagCircle: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: colors.neon,
    alignItems: 'center', justifyContent: 'center',
  },
  tagText: { color: colors.navy, fontSize: 13, fontWeight: font.black },
  exampleBox: { backgroundColor: colors.navy2, borderRadius: radius.sm, padding: 10, borderWidth: 1, borderColor: colors.borderSoft },
  exampleText: { color: colors.neon, fontSize: 11, fontWeight: font.semi },
  timeline: { gap: spacing.lg },
  timelineItem: { flex: 1, gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.lg, padding: spacing.lg, minWidth: 240 },
  stepLabel: { color: colors.neon, fontSize: 10, fontWeight: font.bold, letterSpacing: 1.2 },
  reconcileCard: { borderColor: colors.border },
  reconcileRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 28, alignItems: 'center' },
  reconcileTitle: { color: colors.white, fontSize: 22, fontWeight: font.black },
  reconcileText: { color: colors.muted, fontSize: 13, lineHeight: 21 },
  reconcileList: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  reconcileStep: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reconcileStepText: { color: colors.text, fontSize: 12 },
  reconcileStat: {
    flex: 1, minWidth: 220, backgroundColor: colors.navy2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.neonBorder, padding: spacing.xl, gap: 6,
  },
  reconcileStatLabel: { color: colors.muted, fontSize: 11 },
  reconcileStatValue: { color: colors.neon, fontSize: 38, fontWeight: font.black, letterSpacing: -1 },
  reconcileStatSub: { color: colors.muted2, fontSize: 11, lineHeight: 16 },
  finalCta: { maxWidth, width: '100%', alignSelf: 'center', alignItems: 'center', gap: 14, paddingHorizontal: spacing.xl, paddingVertical: 52 },
  finalTitle: { color: colors.white, fontSize: 28, fontWeight: font.black, textAlign: 'center' },
  finalSub: { color: colors.muted, fontSize: 14, textAlign: 'center', maxWidth: 540, lineHeight: 21 },
});
