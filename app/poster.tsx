import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Copy, Download, FileDown, Info, Link2, Printer, QrCode as QrIcon, ScanLine } from 'lucide-react-native';
import { DashboardShell } from '@/components/DashboardShell';
import { RequireVendor } from '@/components/Gates';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/Section';
import { EmptyState } from '@/components/ui/EmptyState';
import { QrImage } from '@/components/QrImage';
import { colors, font, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { downloadQrPdf, printQrPoster } from '@/lib/exports';
import { copyText } from '@/lib/share';
import { METHOD_LABELS } from '@/lib/types';
import { payUrl, qrDisplayValue } from '@/lib/qr';

type PosterSize = 'A4' | 'A5' | 'Counter';

export default function PosterScreen() {
  return (
    <RequireVendor>
      {() => (
        <DashboardShell>
          <PosterContent />
        </DashboardShell>
      )}
    </RequireVendor>
  );
}

function PosterContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const router = useRouter();
  const params = useLocalSearchParams<{ qr?: string }>();
  const { currentVendor, activeMode, qrCodes, destinations, updateQrCode } = useApp();
  const vendor = currentVendor!;
  const qrs = qrCodes.filter((q) => q.vendorId === vendor.id && q.mode === activeMode);
  const dests = destinations.filter((d) => d.vendorId === vendor.id && d.mode === activeMode);

  const [qrId, setQrId] = useState<string | undefined>(params.qr);
  const [size, setSize] = useState<PosterSize>('A4');
  const [caption, setCaption] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  const selected = useMemo(
    () => qrs.find((q) => q.id === qrId) ?? qrs[0] ?? null,
    [qrs, qrId],
  );
  const dest = selected ? dests.find((d) => d.id === selected.destinationId) ?? null : null;

  useEffect(() => {
    if (selected && params.qr !== selected.id) setQrId(selected.id);
  }, [selected?.id, params.qr]);

  useEffect(() => {
    if (selected) setCaption(selected.branding.caption);
  }, [selected?.id]);

  if (!selected) {
    return (
      <View style={{ gap: spacing.xl }}>
        <PageHeader title="QR Poster Designer" subtitle="Turn any merchant QR into a print-ready poster." />
        <Card>
          <EmptyState
            icon={<QrIcon color={colors.neon} size={22} />}
            title="Generate a QR code first"
            message="Poster designer uses your existing QR codes. Create one in the QR generator, then come back to print."
            action={<Button label="Open QR generator" onPress={() => router.push('/qr')} />}
          />
        </Card>
      </View>
    );
  }

  const destLabel = dest
    ? dest.type === 'paybill'
      ? `PayBill ${dest.number} · Account ${dest.accountRef ?? '—'}`
      : `${METHOD_LABELS[dest.type]} · ${dest.number}`
    : 'General business QR';

  const applyCaption = () => {
    updateQrCode(selected.id, { branding: { ...selected.branding, caption } });
    setToast('Caption updated on this QR code.');
    setTimeout(() => setToast(''), 3000);
  };

  const doPrint = async () => {
    await printQrPoster(selected, vendor, dest, size);
  };

  const doPdf = async () => {
    setBusy(true);
    try {
      await downloadQrPdf(selected, vendor, dest, size === 'A4' ? 'a4' : 'a5');
      setToast('PDF poster downloaded.');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setBusy(false);
    }
  };

  const doCopy = async () => {
    const ok = await copyText(payUrl(selected.merchantRef));
    setToast(ok ? 'Customer link copied.' : 'Copy not available.');
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title="QR Poster Designer"
        subtitle="Design, preview and print branded QR posters for your counter, wall or table."
        right={<Badge label={activeMode === 'demo' ? 'DEMO DATA' : 'PRINT READY'} tone={activeMode === 'demo' ? 'demo' : 'neon'} dot />}
      />

      {toast ? (
        <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View>
      ) : null}

      <View style={[styles.layout, { flexDirection: desktop ? 'row' : 'column' }]}>
        <View style={styles.previewCol}>
          <View style={styles.previewLabelRow}>
            <Text style={styles.previewLabel}>LIVE POSTER PREVIEW · {size}</Text>
            {selected.mode === 'demo' ? <Badge label="DEMO" tone="demo" /> : null}
          </View>
          <LinearGradient
            colors={['#040B16', '#0B1B30', '#102541']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.poster, size === 'A5' && { maxWidth: 380 }, size === 'Counter' && { maxWidth: 300 }]}
          >
            <View style={styles.posterTop}>
              <View>
                <Text style={styles.posterBrand}>TECHLABS <Text style={{ color: colors.neon }}>FINTECH</Text></Text>
                <Text style={styles.posterTag}>SCAN. PAY. TRACK.</Text>
              </View>
              {selected.mode === 'demo' ? <View style={styles.demoChip}><Text style={styles.demoChipText}>DEMO</Text></View> : null}
            </View>

            <View style={styles.posterBody}>
              <Text style={styles.posterLogo}>{vendor.logo}</Text>
              <Text style={styles.posterBiz}>{vendor.businessName}</Text>
              <Text style={styles.posterCaption}>{caption || 'Scan to pay'}</Text>
              <View style={styles.posterQr}>
                <QrImage value={qrDisplayValue(selected)} size={size === 'Counter' ? 130 : size === 'A5' ? 160 : 200} dark={selected.branding.fg} light={selected.branding.bg} />
              </View>
              <Text style={styles.posterPay}>{destLabel}</Text>
              <Text style={styles.posterRef}>Merchant Ref · {selected.merchantRef}</Text>
              <Text style={styles.posterHow}>Open your M-Pesa app, choose the method above, enter the amount and confirm with your M-Pesa PIN on your own phone.</Text>
            </View>

            <Text style={styles.posterFoot}>
              <Text style={{ color: colors.muted, fontWeight: font.bold }}>Never share your M-Pesa PIN.</Text> TECHLABS FINTECH only displays merchant payment details and does not process payments or hold funds.
            </Text>
          </LinearGradient>
        </View>

        <View style={styles.controlsCol}>
          <Card style={{ gap: 14 }}>
            <Text style={styles.sectionTitle}>1. Choose QR code</Text>
            <View style={styles.chipWrap}>
              {qrs.map((q) => (
                <Pressable key={q.id} style={[styles.chip, selected.id === q.id && styles.chipActive]} onPress={() => setQrId(q.id)}>
                  <Text style={[styles.chipText, selected.id === q.id && styles.chipTextActive]} numberOfLines={1}>{q.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>2. Poster size</Text>
            <View style={styles.sizeRow}>
              {(['A4', 'A5', 'Counter'] as PosterSize[]).map((s) => (
                <Pressable key={s} style={[styles.sizeBtn, size === s && styles.sizeBtnActive]} onPress={() => setSize(s)}>
                  <Text style={[styles.sizeLabel, size === s && { color: colors.navy }]}>{s}</Text>
                  <Text style={[styles.sizeHint, size === s && { color: 'rgba(4,11,22,0.65)' }]}>
                    {s === 'A4' ? '210 × 297mm' : s === 'A5' ? '148 × 210mm' : '105 × 148mm'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>3. Caption</Text>
            <Input value={caption} onChangeText={setCaption} placeholder="Scan to pay with M-Pesa" />
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button label="Apply caption" size="sm" variant="secondary" onPress={applyCaption} />
              <Button label="Edit QR colours" size="sm" variant="ghost" onPress={() => router.push('/qr')} />
            </View>

            <View style={styles.divider} />

            <Button label="Print poster" size="lg" icon={<Printer color={colors.navy} size={17} />} onPress={doPrint} fullWidth />
            <View style={styles.actionRow}>
              <Button label="Download PDF" variant="secondary" icon={<FileDown color={colors.neon} size={15} />} loading={busy} onPress={doPdf} style={{ flex: 1 }} />
              <Button label="Copy link" variant="secondary" icon={<Link2 color={colors.neon} size={15} />} onPress={doCopy} style={{ flex: 1 }} />
            </View>
            <Button label="Preview customer page" variant="ghost" icon={<ScanLine color={colors.muted} size={15} />} onPress={() => router.push(`/pay/${selected.merchantRef}` as any)} />
          </Card>

          <Card style={styles.tipCard}>
            <View style={{ flexDirection: 'row', gap: 9, alignItems: 'center' }}>
              <Info color={colors.blue} size={17} />
              <Text style={styles.tipTitle}>Poster printing tips</Text>
            </View>
            <Text style={styles.tipText}>
              A4 for entrances and notice boards. A5 for tables and small counters. Counter size fits beside a till or
              on a service window. Print at high quality and keep the white QR background clean for reliable scanning.
            </Text>
            <View style={styles.tipRow}>
              <Copy color={colors.muted2} size={13} />
              <Text style={styles.tipSmall}>Test-scan the printed QR before placing it.</Text>
            </View>
          </Card>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md },
  toastText: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  layout: { gap: spacing.lg, alignItems: 'flex-start' },
  previewCol: { flex: 1.2, gap: 10, width: '100%', alignItems: 'center' },
  previewLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  previewLabel: { color: colors.muted2, fontSize: 10, fontWeight: font.bold, letterSpacing: 1 },
  poster: {
    width: '100%', maxWidth: 460, borderRadius: radius.lg, borderWidth: 1,
    borderColor: colors.border, padding: spacing.xl, gap: 16,
  },
  posterTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  posterBrand: { color: colors.white, fontSize: 11, fontWeight: font.black, letterSpacing: 0.4 },
  posterTag: { color: colors.muted2, fontSize: 7, letterSpacing: 2, marginTop: 3, fontWeight: font.bold },
  demoChip: { backgroundColor: colors.warning, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  demoChipText: { color: '#231A03', fontSize: 8, fontWeight: font.black, letterSpacing: 1 },
  posterBody: { alignItems: 'center', gap: 8, paddingVertical: spacing.md },
  posterLogo: { fontSize: 34 },
  posterBiz: { color: colors.white, fontSize: 20, fontWeight: font.black, textAlign: 'center', letterSpacing: -0.4 },
  posterCaption: { color: colors.neon, fontSize: 13, fontWeight: font.bold, textAlign: 'center' },
  posterQr: { marginVertical: 6 },
  posterPay: { color: colors.white, fontSize: 13, fontWeight: font.bold, textAlign: 'center' },
  posterRef: { color: colors.muted2, fontSize: 9, letterSpacing: 0.6 },
  posterHow: { color: colors.muted, fontSize: 9.5, lineHeight: 15, textAlign: 'center', maxWidth: 320, marginTop: 4 },
  posterFoot: { color: colors.muted2, fontSize: 7.5, lineHeight: 12, textAlign: 'center', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: 12 },
  controlsCol: { flex: 1, gap: spacing.lg, width: '100%', maxWidth: 520 },
  sectionTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2, borderRadius: radius.pill, paddingHorizontal: 11, paddingVertical: 7, maxWidth: 220 },
  chipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  chipText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  chipTextActive: { color: colors.navy, fontWeight: font.bold },
  sizeRow: { flexDirection: 'row', gap: 8 },
  sizeBtn: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 11, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2 },
  sizeBtnActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  sizeLabel: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  sizeHint: { color: colors.muted2, fontSize: 9 },
  divider: { height: 1, backgroundColor: colors.borderSoft },
  actionRow: { flexDirection: 'row', gap: 8 },
  tipCard: { gap: 10 },
  tipTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  tipText: { color: colors.muted, fontSize: 11, lineHeight: 18 },
  tipRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  tipSmall: { color: colors.muted2, fontSize: 10 },
});
