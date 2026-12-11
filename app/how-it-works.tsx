import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight, CheckCircle2, ChevronDown, CircleDollarSign, ClipboardCheck, Download, FileText,
  Lock, QrCode, ScanLine, ShieldCheck, Smartphone, Sparkles, Store,
} from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/Section';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';

const FAQS = [
  { q: 'What exactly is inside the QR code?', a: 'Your business name, payment method, Till/PayBill/Pochi number, account reference where applicable, a unique merchant reference and a link to your TechLabs customer payment page. Scanning opens that page in the customer\'s browser.' },
  { q: 'Does TechLabs hold or move money?', a: 'No. TechLabs is not a wallet, payment processor, bank or money-holding intermediary. Customers pay directly into your existing M-Pesa destination. We simply display your payment details and store records you enter.' },
  { q: 'Do you confirm payments with Safaricom?', a: 'No. We do not integrate Daraja or any Safaricom API. You record transactions manually and mark them verified after checking your official M-Pesa messages or statement. That is merchant verification, not Safaricom verification.' },
  { q: 'Can a customer\'s PIN be captured?', a: 'Never. No page asks for a PIN. Customers confirm payments inside their own M-Pesa app or SIM toolkit. If anyone requests a PIN on our behalf, treat it as fraud.' },
  { q: 'How are real and demo separated?', a: 'Every vendor, destination, QR code, transaction and ticket is tagged as real or demo. Dashboards and the admin console filter by environment, so demo presentations never contaminate real business records.' },
];

export default function HowItWorksScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <Badge label="HOW IT WORKS" tone="neon" dot />
          <Text style={styles.title}>Scan. Pay. Track. Without touching your M-Pesa setup.</Text>
          <Text style={styles.sub}>
            TECHLABS FINTECH turns the payment numbers you already have into scannable, branded QR codes — then gives you a
            clean way to record and reconcile what comes in.
          </Text>
          <View style={[styles.heroActions, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Button label="Create merchant account" size="lg" rightIcon={<ArrowRight color={colors.navy} size={17} />} onPress={() => router.push('/register')} fullWidth={!desktop} />
            <Button label="See the demo" size="lg" variant="secondary" icon={<Sparkles color={colors.warning} size={17} />} onPress={() => router.push('/demo')} fullWidth={!desktop} />
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="The flow" title="From your till number to a tracked payment" />
          <View style={[styles.steps, { flexDirection: desktop ? 'row' : 'column' }]}>
            {[
              { icon: Store, n: '01', title: 'Register your destination', text: 'Add the business and the genuine Till, PayBill or Pochi number customers should pay. Keep as many destinations as you need.' },
              { icon: QrCode, n: '02', title: 'Generate a QR code', text: 'Each QR carries your merchant info and opens a payment page. Customise colours, caption and logo, then download or print.' },
              { icon: ScanLine, n: '03', title: 'Customer scans & pays', text: 'The page shows your name, the exact number, amount input and step-by-step instructions. The customer pays inside their own M-Pesa app.' },
              { icon: ClipboardCheck, n: '04', title: 'Record & reconcile', text: 'Save the M-Pesa transaction code, then mark it verified once you check your official M-Pesa message or statement. Export for yourbooks.' },
            ].map(({ icon: Icon, n, title, text }) => (
              <Card key={n} style={styles.stepCard}>
                <Text style={styles.stepN}>{n}</Text>
                <View style={styles.iconBox}><Icon color={colors.neon} size={20} /></View>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardText}>{text}</Text>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="Two environments" title="Real and demo, kept strictly apart" />
          <View style={[styles.twoCol, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={[styles.modeCard, { borderColor: colors.neonBorder }]}>
              <Badge label="REAL MODE" tone="neon" />
              <Text style={styles.modeTitle}>Live business records</Text>
              <Text style={styles.cardText}>
                For genuine merchants. Register your actual M-Pesa destinations, print real QR codes and keep authentic
                payment records for daily reconciliation and accounting.
              </Text>
              <View style={styles.list}>
                {['Real vendor accounts', 'Genuine Till, PayBill & Pochi', 'Printable branded QR posters', 'PDF & Excel exports'].map((t) => (
                  <View key={t} style={styles.listRow}><CheckCircle2 color={colors.neon} size={14} /><Text style={styles.listText}>{t}</Text></View>
                ))}
              </View>
            </Card>
            <Card style={[styles.modeCard, { borderColor: 'rgba(255,200,87,0.35)' }]}>
              <Badge label="DEMO MODE" tone="demo" />
              <Text style={styles.modeTitle}>Safe sandbox</Text>
              <Text style={styles.cardText}>
                For demonstrations and investor pitches. Sample merchants, sample numbers, simulated journeys and
                DEMO-watermarked receipts. No real money can move.
              </Text>
              <View style={styles.list}>
                {['Pre-seeded sample merchants', 'Simulated success / pending / failed / cancelled', 'Watermarked demo receipts', 'Sample analytics'].map((t) => (
                  <View key={t} style={styles.listRow}><CheckCircle2 color={colors.warning} size={14} /><Text style={styles.listText}>{t}</Text></View>
                ))}
              </View>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="Customer experience" title="What the customer sees after scanning" />
          <View style={[styles.payRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={styles.payPreview}>
              <View style={styles.payHead}>
                <View style={styles.payLogo}><Text style={{ fontSize: 26 }}>🔧</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.payBiz}>Savannah Auto Spares</Text>
                  <Text style={styles.payMeta}>Automotive · Nairobi</Text>
                </View>
                <Badge label="VERIFIED MERCHANT" tone="neon" />
              </View>
              <View style={styles.payDest}>
                <Text style={styles.payDestLabel}>PAY VIA</Text>
                <Text style={styles.payDestValue}>M-Pesa Till Number</Text>
                <Text style={styles.payDestNumber}>8845120</Text>
              </View>
              <View style={styles.payAmount}>
                <Text style={styles.payAmountLabel}>Enter amount</Text>
                <Text style={styles.payAmountValue}>KES 0</Text>
              </View>
              <View style={styles.payBtn}><Text style={styles.payBtnText}>Open M-Pesa on this phone</Text></View>
              <View style={styles.paySafety}><Lock color={colors.neon} size={13} /><Text style={styles.paySafetyText}>We never ask for your M-Pesa PIN.</Text></View>
            </Card>
            <View style={{ flex: 1, gap: 12, minWidth: 280 }}>
              {[
                { icon: Store, title: 'Merchant identity', text: 'Business name, logo, category and location so the customer confirms they are paying the right place.' },
                { icon: Smartphone, title: 'Exact payment details', text: 'The method and number, plus the account reference for PayBill.' },
                { icon: CircleDollarSign, title: 'Amount and instructions', text: 'Customers enter the amount and follow numbered steps to complete payment in their own M-Pesa app.' },
                { icon: ShieldCheck, title: 'No PIN, no auto-confirmation', text: 'The page never asks for a PIN and never claims to confirm the payment. The merchant records it manually.' },
              ].map(({ icon: Icon, title, text }) => (
                <View key={title} style={styles.featureRow}>
                  <View style={styles.featureIcon}><Icon color={colors.neon} size={17} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.featureTitle}>{title}</Text>
                    <Text style={styles.cardText}>{text}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="Payment records" title="Honest statuses, merchant-controlled" />
          <View style={styles.statusRow}>
            {[
              { label: 'Recorded', desc: 'Saved from a customer M-Pesa code', color: colors.blue },
              { label: 'Awaiting verification', desc: 'Not yet checked against your statement', color: colors.warning },
              { label: 'Verified by merchant', desc: 'You checked your official M-Pesa records', color: colors.neon },
              { label: 'Rejected', desc: 'Invalid or unconfirmed record', color: colors.danger },
            ].map((s) => (
              <View key={s.label} style={styles.statusCell}>
                <View style={[styles.statusDot, { backgroundColor: s.color }]} />
                <Text style={styles.statusLabel}>{s.label}</Text>
                <Text style={styles.statusDesc}>{s.desc}</Text>
              </View>
            ))}
          </View>
          <View style={styles.honesty}>
            <ShieldCheck color={colors.neon} size={20} />
            <Text style={styles.honestyText}>
              "Verified by merchant" means you verified it yourself against your official M-Pesa messages or statement.
              It is not independent Safaricom verification. TECHLABS FINTECH does not connect to Safaricom Daraja APIs,
              does not request API credentials and does not automatically confirm payments.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <View style={{ gap: 8 }}>
            {FAQS.map((f, i) => (
              <Pressable key={f.q} style={styles.faq} onPress={() => setOpen(open === i ? null : i)}>
                <View style={styles.faqHead}>
                  <Text style={styles.faqQ}>{f.q}</Text>
                  <ChevronDown color={colors.muted} size={17} style={{ transform: [{ rotate: open === i ? '180deg' : '0deg' }] }} />
                </View>
                {open === i ? <Text style={styles.faqA}>{f.a}</Text> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.finalCta}>
          <Text style={styles.finalTitle}>Ready to scan, pay and track?</Text>
          <Text style={styles.finalSub}>Set up your merchant QR in minutes. No API keys, no payment gateway, no held funds.</Text>
          <View style={[styles.heroActions, { justifyContent: 'center', flexDirection: desktop ? 'row' : 'column' }]}>
            <Button label="Register real business" size="lg" icon={<Store color={colors.navy} size={17} />} onPress={() => router.push('/register')} fullWidth={!desktop} />
            <Button label="Open demo mode" size="lg" variant="secondary" onPress={() => router.push('/demo')} fullWidth={!desktop} />
          </View>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, alignItems: 'center', gap: 16, paddingHorizontal: spacing.xl, paddingVertical: 48 },
  title: { color: colors.white, fontSize: 36, lineHeight: 42, fontWeight: font.black, letterSpacing: -0.9, textAlign: 'center', maxWidth: 800 },
  sub: { color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 680 },
  heroActions: { gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 36 },
  steps: { gap: spacing.lg },
  stepCard: { flex: 1, minWidth: 230, gap: 9, position: 'relative', overflow: 'hidden' },
  stepN: { position: 'absolute', top: 10, right: 16, color: 'rgba(61,255,162,0.16)', fontSize: 42, fontWeight: font.black },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  cardText: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  twoCol: { gap: spacing.lg },
  modeCard: { flex: 1, minWidth: 280, gap: 12 },
  modeTitle: { color: colors.white, fontSize: 19, fontWeight: font.black },
  list: { gap: 8, marginTop: 2 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listText: { color: colors.text, fontSize: 12 },
  payRow: { gap: spacing.lg, alignItems: 'center' },
  payPreview: { width: 340, maxWidth: '100%', gap: 12 },
  payHead: { flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' },
  payLogo: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  payBiz: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  payMeta: { color: colors.muted2, fontSize: 10, marginTop: 2 },
  payDest: { backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: 12, gap: 2 },
  payDestLabel: { color: colors.muted2, fontSize: 8, fontWeight: font.bold, letterSpacing: 1 },
  payDestValue: { color: colors.muted, fontSize: 10 },
  payDestNumber: { color: colors.white, fontSize: 20, fontWeight: font.black },
  payAmount: { backgroundColor: colors.navy2, borderRadius: radius.md, padding: 12, borderWidth: 1, borderColor: colors.borderSoft },
  payAmountLabel: { color: colors.muted2, fontSize: 9 },
  payAmountValue: { color: colors.white, fontSize: 21, fontWeight: font.black },
  payBtn: { backgroundColor: colors.neon, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  payBtnText: { color: colors.navy, fontSize: 12, fontWeight: font.bold },
  paySafety: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  paySafetyText: { color: colors.muted2, fontSize: 9.5 },
  featureRow: { flexDirection: 'row', gap: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.md },
  featureIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  featureTitle: { color: colors.white, fontSize: 12.5, fontWeight: font.semi, marginBottom: 2 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statusCell: { flex: 1, minWidth: 180, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.lg, gap: 5 },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  statusLabel: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  statusDesc: { color: colors.muted2, fontSize: 10.5, lineHeight: 15 },
  honesty: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.lg, marginTop: spacing.lg },
  honestyText: { color: colors.text, fontSize: 12, lineHeight: 19, flex: 1 },
  faq: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.lg, gap: 8 },
  faqHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  faqQ: { color: colors.white, fontSize: 13, fontWeight: font.semi, flex: 1 },
  faqA: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  finalCta: { maxWidth, width: '100%', alignSelf: 'center', alignItems: 'center', gap: 12, paddingHorizontal: spacing.xl, paddingVertical: 48 },
  finalTitle: { color: colors.white, fontSize: 27, fontWeight: font.black, textAlign: 'center' },
  finalSub: { color: colors.muted, fontSize: 13, textAlign: 'center', maxWidth: 560, lineHeight: 20 },
});
