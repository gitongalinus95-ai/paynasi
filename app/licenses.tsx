import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import {
  BookOpenCheck, Copyright, FileBadge, Fingerprint, Lock, ScrollText, ShieldCheck, Smartphone,
} from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/Section';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { CUSTOMER_CARE } from '@/constants/contact';

const THIRD_PARTY = [
  { name: 'PesaQR', license: 'MIT', use: 'M-PESA scan payload format (BG / PB / SM) and banner design inspiration.', url: 'https://github.com/DavidAmunga/pesaqr' },
  { name: 'react-native-qrcode-svg', license: 'MIT', use: 'On-screen QR code rendering.', url: 'https://github.com/awesome-cookie/react-native-qrcode-svg' },
  { name: 'node-qrcode (qrcode)', license: 'MIT', use: 'PNG data URLs for download and print.', url: 'https://github.com/soldair/node-qrcode' },
  { name: 'jsPDF', license: 'MIT', use: 'PDF poster and record exports.', url: 'https://github.com/parallax/jsPDF' },
  { name: 'Lucide', license: 'ISC', use: 'Interface icon set (lucide-react-native).', url: 'https://lucide.dev' },
  { name: 'Expo / React Native', license: 'MIT', use: 'App runtime and web rendering.', url: 'https://expo.dev' },
];

const PROTOCOLS = [
  {
    icon: Smartphone,
    title: 'Payment Safety Protocol',
    points: [
      'No page on PAYNASI ever requests an M-Pesa PIN, OTP or SIM toolkit password.',
      'Customers always confirm payments inside their own official M-Pesa app or USSD menu.',
      'Payment QR codes contain only the merchant destination and an optional amount — never credentials.',
      'Anything asking for your PIN in our name is fraud. Stop and report it to customer care.',
    ],
  },
  {
    icon: Fingerprint,
    title: 'Data Handling Protocol',
    points: [
      'Merchant records are stored per environment (Real or Demo) and never shared across modes.',
      'We store only the business details and payment records you enter — no M-Pesa API credentials.',
      'Exports (PDF, Excel, CSV) are generated on your device from your own records.',
      'You can request correction or deletion of your data via customer care.',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Merchant Verification Protocol',
    points: [
      'Recorded, Awaiting verification, Verified by merchant and Rejected are merchant statuses.',
      'Verification means you checked your own M-Pesa statement — never Safaricom confirmation.',
      'Rejected records stay visible for audit; they are not silently deleted.',
      'Demo transactions are always watermarked DEMO and never represent real money.',
    ],
  },
  {
    icon: Lock,
    title: 'Acceptable Use Protocol',
    points: [
      'You may only register Till, PayBill and Pochi numbers you own or are authorised to operate.',
      'Impersonating another business, or generating QRs for fraud, is prohibited and will be suspended.',
      'Demo Mode must never be presented as proof of a real payment.',
      'Accounts may be suspended for abuse, chargeback fraud or misuse of the QR tools.',
    ],
  },
];

export default function LicensesScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;

  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <Badge label="LICENCES & PROTOCOLS" tone="neon" dot />
          <Text style={styles.title}>Our licences, protocols and the software we build on.</Text>
          <Text style={styles.sub}>
            PAYNASI is our own platform. Here is the licence it is offered under, the protocols that govern how it behaves,
            and the open-source projects we gratefully build on.
          </Text>
          <Text style={styles.updated}>Last updated: 12 December 2026 · PAYNASI, Kenya</Text>
        </View>

        <View style={styles.section}>
          <View style={[styles.twoCol, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={styles.licenseCard}>
              <View style={styles.iconBox}><Copyright color={colors.neon} size={20} /></View>
              <Text style={styles.cardTitle}>PAYNASI Proprietary Licence</Text>
              <Text style={styles.body}>
                The PAYNASI name, logo, interface, source code and documentation are © 2026 PAYNASI and its author,
                Linnus Gitonga. All rights reserved.
              </Text>
              <Text style={styles.body}>
                You may use PAYNASI to generate payment QR codes and keep records for businesses you own or operate. You may
                not resell, sublicense, or redistribute the platform as your own product without written permission.
              </Text>
              <View style={styles.note}>
                <FileBadge color={colors.warning} size={15} />
                <Text style={styles.noteText}>
                  This is an application licence — not a licence to M-PESA. M-PESA and Safaricom are trademarks of
                  Safaricom PLC and are used here only to describe the payment method.
                </Text>
              </View>
            </Card>

            <Card style={[styles.licenseCard, { borderColor: colors.neonBorder }]}>
              <View style={styles.iconBox}><BookOpenCheck color={colors.neon} size={20} /></View>
              <Text style={styles.cardTitle}>What PAYNASI is — and is not</Text>
              <Text style={styles.body}>
                PAYNASI generates QR codes that contain merchant payment information and tools to record and reconcile
                payments manually.
              </Text>
              <Text style={styles.body}>
                It is <Text style={styles.strong}>not</Text> a payment processor, wallet, bank or money-holding intermediary.
                It does not integrate the Safaricom Daraja API, does not hold funds, and does not ask for customer PINs.
                Every payment goes directly to the merchant's own M-Pesa destination.
              </Text>
              <Pressable onPress={() => Linking.openURL(`mailto:${CUSTOMER_CARE.email}`)}>
                <Text style={styles.link}>Licensing questions → {CUSTOMER_CARE.email}</Text>
              </Pressable>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading
            eyebrow="Platform protocols"
            title="How the platform is required to behave"
            subtitle="These are our operating rules — they apply to every page, every mode and every record."
          />
          <View style={styles.grid}>
            {PROTOCOLS.map((p) => (
              <Card key={p.title} style={styles.protocolCard}>
                <View style={styles.iconBox}><p.icon color={colors.neon} size={18} /></View>
                <Text style={styles.protocolTitle}>{p.title}</Text>
                {p.points.map((t) => (
                  <View key={t} style={styles.pointRow}>
                    <View style={styles.bullet} />
                    <Text style={styles.pointText}>{t}</Text>
                  </View>
                ))}
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading
            eyebrow="Open source"
            title="Third-party licences"
            subtitle="PAYNASI stands on excellent open-source work. Each project keeps its own licence; we only use them within it."
          />
          <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
            {THIRD_PARTY.map((t, i) => (
              <Pressable
                key={t.name}
                onPress={() => Linking.openURL(t.url)}
                style={({ hovered }: any) => [styles.row, i !== 0 && styles.rowBorder, hovered && { backgroundColor: colors.surfaceAlt }]}
              >
                <View style={{ flex: 1.1, gap: 2, minWidth: 140 }}>
                  <Text style={styles.rowName}>{t.name}</Text>
                  <Text style={styles.rowLicense}>{t.license} licence</Text>
                </View>
                <Text style={styles.rowUse}>{t.use}</Text>
              </Pressable>
            ))}
          </Card>
          <Text style={styles.footnote}>
            PesaQR is MIT-licensed (© David Amunga). The M-PESA scan payload formats described in our documentation are
            adopted from that project. All other trademarks belong to their respective owners.
          </Text>
        </View>

        <View style={styles.section}>
          <Card style={styles.cta}>
            <ScrollText color={colors.neon} size={22} />
            <View style={{ flex: 1, minWidth: 220, gap: 4 }}>
              <Text style={styles.cardTitle}>Need the full legal texts?</Text>
              <Text style={styles.body}>
                See our Terms & Conditions and Privacy Policy, or contact customer care on {CUSTOMER_CARE.display}.
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, paddingHorizontal: spacing.xl, paddingVertical: 44, gap: 12, alignItems: 'center' },
  title: { color: colors.white, fontSize: 34, lineHeight: 40, fontWeight: font.black, letterSpacing: -0.8, textAlign: 'center', maxWidth: 780 },
  sub: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: 'center', maxWidth: 720 },
  updated: { color: colors.muted2, fontSize: 11 },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 26, gap: spacing.lg },
  twoCol: { gap: spacing.lg, alignItems: 'stretch' },
  licenseCard: { flex: 1, minWidth: 300, gap: 11 },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  body: { color: colors.muted, fontSize: 12.5, lineHeight: 20 },
  strong: { color: colors.white, fontWeight: font.bold },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.md },
  noteText: { color: colors.warning, fontSize: 10.5, lineHeight: 16, flex: 1 },
  link: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  protocolCard: { flexGrow: 1, flexBasis: 300, minWidth: 260, gap: 9, maxWidth: 560 },
  protocolTitle: { color: colors.white, fontSize: 14, fontWeight: font.bold, marginBottom: 2 },
  pointRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.neon, marginTop: 6 },
  pointText: { color: colors.muted, fontSize: 11.5, lineHeight: 17, flex: 1 },
  row: { flexDirection: 'row', gap: 14, padding: spacing.lg, flexWrap: 'wrap', alignItems: 'flex-start' },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.borderSoft },
  rowName: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  rowLicense: { color: colors.neon, fontSize: 10, fontWeight: font.semi },
  rowUse: { flex: 1.6, color: colors.muted, fontSize: 11.5, lineHeight: 17, minWidth: 200 },
  footnote: { color: colors.muted2, fontSize: 10.5, lineHeight: 16 },
  cta: { flexDirection: 'row', gap: 14, alignItems: 'center', flexWrap: 'wrap' },
});
