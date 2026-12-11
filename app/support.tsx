import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, CheckCircle2, ChevronDown, Clock, Mail, MessageSquare, Phone, Send, ShieldCheck } from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { SectionHeading } from '@/components/ui/Section';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { CUSTOMER_CARE, telHref } from '@/constants/contact';
import { useApp } from '@/context/AppContext';

const FAQS = [
  { q: 'Does TECHLABS FINTECH process my M-Pesa payments?', a: 'No. We are not a payment processor, wallet or money-holding intermediary. We generate QR codes containing your merchant payment information. Customers pay directly to your existing Safaricom M-Pesa Till, PayBill or Pochi la Biashara destination.' },
  { q: 'Do I need Safaricom Daraja API credentials?', a: 'No. There is no Daraja integration anywhere on this platform. You only need your own M-Pesa Till number, PayBill number or Pochi phone number, exactly as shown on your M-Pesa statement.' },
  { q: 'Will the dashboard verify payments automatically?', a: 'No. We never claim automatic M-Pesa verification. You record the transaction code from your official M-Pesa messages or statement, then mark it “Verified by merchant”. That is your own reconciliation, not independent Safaricom verification.' },
  { q: 'What is the difference between Real Mode and Demo Mode?', a: 'Real Mode is for genuine businesses and genuine M-Pesa destinations. Demo Mode is a sandbox with sample merchants, simulated payment journeys and DEMO-watermarked receipts. The two environments are kept completely separate.' },
  { q: 'Can I register more than one payment destination?', a: 'Yes. A single merchant account can hold multiple Till numbers, PayBill destinations and Pochi numbers. Each can have its own branded QR code.' },
  { q: 'How do I print my QR code?', a: 'Open the QR generator or poster designer and choose A4, A5 or counter size. You can download a PNG, download a PDF, or send the poster straight to print. Test-scan the printed QR before placing it.' },
  { q: 'Do you ask customers for their M-Pesa PIN?', a: 'Never. No page on this platform asks for a customer PIN. Customers confirm payments inside their own M-Pesa app or SIM toolkit. If anyone asks for your PIN on our behalf, treat it as fraud and contact support.' },
  { q: 'How do I reconcile my records?', a: 'Record the M-Pesa transaction code, amount, method and customer reference. Later, compare those records with your official M-Pesa messages or statement and update status to “Verified by merchant” for confirmed payments.' },
];

export default function SupportScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { currentVendor, addTicket } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  const [form, setForm] = useState({
    name: currentVendor?.fullName ?? '',
    email: currentVendor?.email ?? '',
    subject: '',
    message: '',
  });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = () => {
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setError('Please complete all fields so we can help you.');
      return;
    }
    addTicket(form);
    setSent(true);
    setError('');
    setForm({ ...form, subject: '', message: '' });
  };

  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <Badge label="SUPPORT" tone="neon" dot />
          <Text style={styles.title}>We're here to help you get paid.</Text>
          <Text style={styles.sub}>
            Questions about QR codes, payment records, subscriptions or demo presentations? Reach the TechLabs support team.
          </Text>
          <View style={[styles.contactRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            {[
              { icon: Mail, title: 'Email support', value: CUSTOMER_CARE.email, note: 'Replies within one business day', href: `mailto:${CUSTOMER_CARE.email}` },
              { icon: Phone, title: 'Customer care', value: CUSTOMER_CARE.display, note: CUSTOMER_CARE.hours, href: telHref },
              { icon: Clock, title: 'Help centre', value: 'Self-service answers', note: 'Browse the FAQs below' },
            ].map((c) => {
              const body = (
                <Card style={styles.contactCard}>
                  <View style={styles.contactIcon}><c.icon color={colors.neon} size={19} /></View>
                  <View style={{ gap: 3 }}>
                    <Text style={styles.contactTitle}>{c.title}</Text>
                    <Text style={styles.contactValue}>{c.value}</Text>
                    <Text style={styles.contactNote}>{c.note}</Text>
                  </View>
                </Card>
              );
              return c.href ? (
                <Pressable key={c.title} style={{ flex: 1, minWidth: 240 }} onPress={() => Linking.openURL(c.href!)}>
                  {body}
                </Pressable>
              ) : (
                <View key={c.title} style={{ flex: 1, minWidth: 240 }}>{body}</View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={[styles.twoCol, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={{ flex: 1, gap: 14 }}>
              <View style={styles.headRow}>
                <View style={styles.headIcon}><MessageSquare color={colors.neon} size={18} /></View>
                <View><Text style={styles.cardTitle}>Send us a message</Text><Text style={styles.cardSub}>Create a support ticket and we'll follow up by email.</Text></View>
              </View>

              {sent ? (
                <View style={styles.successBox}>
                  <CheckCircle2 color={colors.neon} size={26} />
                  <Text style={styles.successTitle}>Ticket created</Text>
                  <Text style={styles.successText}>
                    Thanks, {form.name.split(' ')[0]}. Your message has been logged in our support queue. We'll reply to {form.email} soon.
                  </Text>
                  <Button label="Send another message" size="sm" variant="secondary" onPress={() => setSent(false)} />
                </View>
              ) : (
                <View style={{ gap: 13 }}>
                  {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
                  <View style={[styles.formRow, { flexDirection: desktop ? 'row' : 'column' }]}>
                    <Input label="Full name" required value={form.name} onChangeText={(t) => setForm({ ...form, name: t })} placeholder="Your name" containerStyle={{ flex: 1 }} />
                    <Input label="Email" required value={form.email} onChangeText={(t) => setForm({ ...form, email: t })} placeholder="you@example.com" containerStyle={{ flex: 1 }} keyboardType="email-address" autoCapitalize="none" />
                  </View>
                  <Input label="Subject" required value={form.subject} onChangeText={(t) => setForm({ ...form, subject: t })} placeholder="e.g. Help printing my A5 poster" />
                  <Input
                    label="Message"
                    required
                    value={form.message}
                    onChangeText={(t) => setForm({ ...form, message: t })}
                    placeholder="Tell us what you need help with…"
                    multiline
                    numberOfLines={5}
                    style={{ minHeight: 110, textAlignVertical: 'top' }}
                  />
                  <Button label="Create support ticket" icon={<Send color={colors.navy} size={15} />} onPress={submit} />
                  <Text style={styles.formNote}>Never include your M-Pesa PIN, Safaricom password or API credentials in a ticket.</Text>
                </View>
              )}
            </Card>

            <View style={{ flex: 1, gap: spacing.lg }}>
              <Card style={{ gap: 12 }}>
                <Text style={styles.cardTitle}>Before you write</Text>
                {[
                  'Check the FAQ — most QR and record questions are answered there.',
                  'For payment disputes, keep the M-Pesa confirmation SMS safe.',
                  'For account changes, sign in with the email on your merchant account.',
                ].map((t) => (
                  <View key={t} style={styles.bulletRow}><CheckCircle2 color={colors.neon} size={14} /><Text style={styles.bulletText}>{t}</Text></View>
                ))}
              </Card>
              <Card style={styles.alertCard}>
                <ShieldCheck color={colors.neon} size={18} />
                <Text style={styles.alertText}>
                  TECHLABS FINTECH will never call or message you asking for your M-Pesa PIN, OTP or Safaricom credentials.
                  Payments always go directly to your own M-Pesa destination.
                </Text>
              </Card>
              <Card style={{ gap: 10 }}>
                <Text style={styles.cardTitle}>Explore the platform</Text>
                <Button label="Open QR generator" variant="secondary" size="sm" onPress={() => router.push('/qr')} />
                <Button label="View demo mode" variant="ghost" size="sm" onPress={() => router.push('/demo')} />
                <Button label="Read terms & conditions" variant="ghost" size="sm" onPress={() => router.push('/terms')} />
              </Card>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="FAQ" title="Answers to common questions" />
          <View style={{ gap: 8 }}>
            {FAQS.map((f, i) => (
              <Pressable key={f.q} style={styles.faq} onPress={() => setOpen(open === i ? null : i)}>
                <View style={styles.faqHead}>
                  <Text style={styles.faqQ}>{f.q}</Text>
                  <ChevronDown color={colors.muted} size={18} style={{ transform: [{ rotate: open === i ? '180deg' : '0deg' }] }} />
                </View>
                {open === i ? <Text style={styles.faqA}>{f.a}</Text> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.finalCta}>
          <Text style={styles.finalTitle}>Still need a hand?</Text>
          <Text style={styles.finalSub}>Our team supports merchants across all 47 counties.</Text>
          <Button label="Email support" size="lg" icon={<Mail color={colors.navy} size={17} />} onPress={() => router.push('/support')} rightIcon={<ArrowRight color={colors.navy} size={17} />} />
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft,
    paddingHorizontal: spacing.xl, paddingVertical: 48, gap: 16, alignItems: 'center',
  },
  title: { color: colors.white, fontSize: 36, fontWeight: font.black, textAlign: 'center', letterSpacing: -0.9, maxWidth: 700 },
  sub: { color: colors.muted, fontSize: 14, textAlign: 'center', maxWidth: 620, lineHeight: 22 },
  contactRow: { maxWidth, width: '100%', gap: spacing.md, marginTop: 10 },
  contactCard: { flex: 1, flexDirection: 'row', gap: 12, alignItems: 'center', minWidth: 240 },
  contactIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  contactTitle: { color: colors.muted2, fontSize: 10, fontWeight: font.semi },
  contactValue: { color: colors.white, fontSize: 14, fontWeight: font.bold },
  contactNote: { color: colors.muted2, fontSize: 10 },
  section: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 32 },
  twoCol: { gap: spacing.lg, alignItems: 'flex-start' },
  headRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  headIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  cardSub: { color: colors.muted2, fontSize: 11, marginTop: 2 },
  formRow: { gap: 12 },
  errorBox: { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: 'rgba(255,92,122,0.35)', borderRadius: radius.sm, padding: 10 },
  errorText: { color: colors.danger, fontSize: 12 },
  formNote: { color: colors.muted2, fontSize: 10, textAlign: 'center' },
  successBox: { alignItems: 'center', gap: 10, paddingVertical: 30 },
  successTitle: { color: colors.white, fontSize: 18, fontWeight: font.bold },
  successText: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20, maxWidth: 420 },
  bulletRow: { flexDirection: 'row', gap: 9, alignItems: 'flex-start' },
  bulletText: { color: colors.muted, fontSize: 12, lineHeight: 18, flex: 1 },
  alertCard: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: colors.neonSoft, borderColor: colors.neonBorder },
  alertText: { color: colors.text, fontSize: 11, lineHeight: 17, flex: 1 },
  faq: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.lg, gap: 8 },
  faqHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  faqQ: { color: colors.white, fontSize: 13, fontWeight: font.semi, flex: 1 },
  faqA: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  finalCta: { maxWidth, width: '100%', alignSelf: 'center', alignItems: 'center', gap: 12, paddingHorizontal: spacing.xl, paddingVertical: 48 },
  finalTitle: { color: colors.white, fontSize: 26, fontWeight: font.black },
  finalSub: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
