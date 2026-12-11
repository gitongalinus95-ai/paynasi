import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';

interface Section {
  title: string;
  body: string[];
}

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <SiteShell>
      <ScrollView>
        <View style={styles.hero}>
          <Badge label="LEGAL" tone="blue" />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.updated}>Last updated: 11 December 2026 · TECHLABS FINTECH, Kenya</Text>
          <Text style={styles.intro}>{intro}</Text>
        </View>

        <View style={styles.body}>
          <Card style={styles.summary}>
            <Text style={styles.summaryTitle}>The short version</Text>
            <Text style={styles.summaryText}>
              TECHLABS FINTECH generates QR codes containing merchant payment information and provides tools for manual
              payment record keeping. We are not a payment processor, wallet, bank or money-holding intermediary. We do not
              integrate Safaricom Daraja APIs, request M-Pesa API credentials or ask for customer PINs. All money goes
              directly to the merchant's existing M-Pesa destination.
            </Text>
          </Card>

          {sections.map((s, i) => (
            <View key={s.title} style={styles.section}>
              <View style={styles.sectionHead}>
                <View style={styles.num}><Text style={styles.numText}>{i + 1}</Text></View>
                <Text style={styles.sectionTitle}>{s.title}</Text>
              </View>
              {s.body.map((p, j) => (
                <Text key={j} style={styles.paragraph}>{p}</Text>
              ))}
            </View>
          ))}

          <Card style={styles.contact}>
            <Text style={styles.contactTitle}>Questions about this document?</Text>
            <Text style={styles.paragraph}>Email support@techlabs.co.ke and our team will respond within one business day.</Text>
            <Text style={styles.contactFootnote}>TECHLABS FINTECH · SCAN. PAY. TRACK. · Powered by TechLabs.</Text>
          </Card>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, paddingHorizontal: spacing.xl, paddingVertical: 44, gap: 12, alignItems: 'center' },
  title: { color: colors.white, fontSize: 34, fontWeight: font.black, letterSpacing: -0.8, textAlign: 'center' },
  updated: { color: colors.muted2, fontSize: 11 },
  intro: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', maxWidth: 720 },
  body: { maxWidth: 880, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 32, gap: 22 },
  summary: { backgroundColor: colors.neonSoft, borderColor: colors.neonBorder, gap: 8 },
  summaryTitle: { color: colors.neon, fontSize: 13, fontWeight: font.bold },
  summaryText: { color: colors.text, fontSize: 12, lineHeight: 19 },
  section: { gap: 9 },
  sectionHead: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  num: { width: 26, height: 26, borderRadius: 8, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.neon, fontSize: 11, fontWeight: font.bold },
  sectionTitle: { color: colors.white, fontSize: 16, fontWeight: font.bold, flex: 1 },
  paragraph: { color: colors.muted, fontSize: 12.5, lineHeight: 20 },
  contact: { gap: 8, marginTop: 10 },
  contactTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  contactFootnote: { color: colors.muted2, fontSize: 10, marginTop: 4 },
});