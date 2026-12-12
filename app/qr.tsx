import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Check, Copy, Download, FileDown, FileText, Link2, Palette, Plus, Printer, QrCode,
  RefreshCw, ScanLine, Smartphone, Sparkles, ToggleLeft, ToggleRight, Trash2,
} from 'lucide-react-native';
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
import { formatDate } from '@/lib/format';
import { downloadQrPdf, downloadQrPng } from '@/lib/exports';
import { copyText } from '@/lib/share';
import { METHOD_LABELS, PaymentMethod, QrCode as QrCodeType } from '@/lib/types';
import { payUrl, previewQrValue, qrDisplayValue } from '@/lib/qr';

const FG_PRESETS = ['#040B16', '#0B1B30', '#14532D', '#312E81', '#7F1D1D'];
const BG_PRESETS = ['#FFFFFF', '#F1F8F4', '#FFF8E7', '#EAF2FA', '#F5F0FF'];

export default function QrGeneratorScreen() {
  return (
    <RequireVendor>
      {() => (
        <DashboardShell>
          <QrContent />
        </DashboardShell>
      )}
    </RequireVendor>
  );
}

function QrContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const router = useRouter();
  const { currentVendor, activeMode, destinations, qrCodes, addQrCode, updateQrCode, regenerateQrCode } = useApp();
  const vendor = currentVendor!;
  const dests = destinations.filter((d) => d.vendorId === vendor.id && d.mode === activeMode);
  const qrs = qrCodes.filter((q) => q.vendorId === vendor.id && q.mode === activeMode);

  const [destinationId, setDestinationId] = useState<string | 'general'>('general');
  const [label, setLabel] = useState('Counter QR');
  const [caption, setCaption] = useState('Scan to pay with M-Pesa');
  const [fg, setFg] = useState(FG_PRESETS[0]);
  const [bg, setBg] = useState(BG_PRESETS[0]);
  const [showLogo, setShowLogo] = useState(true);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = qrs.find((q) => q.id === selectedId) ?? qrs[0] ?? null;
  const selectedDest = selected ? dests.find((d) => d.id === selected.destinationId) ?? null : null;

  const payloadPreview = useMemo(() => {
    const dest = destinationId === 'general' ? null : dests.find((d) => d.id === destinationId) ?? null;
    return previewQrValue({
      businessName: vendor.businessName,
      type: dest?.type ?? 'general',
      number: dest?.number,
      accountRef: dest?.accountRef,
    });
  }, [destinationId, dests, vendor.businessName]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const generate = () => {
    const dest = destinationId === 'general' ? null : dests.find((d) => d.id === destinationId) ?? null;
    const type: PaymentMethod | 'general' = dest?.type ?? 'general';
    const qr = addQrCode({
      destinationId: dest?.id ?? null,
      type,
      label: label || 'Merchant QR',
      branding: { fg, bg, showLogo, caption },
    });
    if (qr) {
      setSelectedId(qr.id);
      notify('QR code generated. Download or print it below.');
      router.setParams({ created: qr.id });
    }
  };

  const handlePng = async (qr: QrCodeType) => {
    setBusy(`png-${qr.id}`);
    try {
      await downloadQrPng(qr, vendor, dests.find((d) => d.id === qr.destinationId));
      notify('PNG downloaded.');
    } finally {
      setBusy('');
    }
  };

  const handlePdf = async (qr: QrCodeType) => {
    setBusy(`pdf-${qr.id}`);
    try {
      await downloadQrPdf(qr, vendor, dests.find((d) => d.id === qr.destinationId), 'a4');
      notify('A4 PDF poster downloaded.');
    } finally {
      setBusy('');
    }
  };

  const handleCopy = async (qr: QrCodeType) => {
    const ok = await copyText(payUrl(qr.merchantRef));
    notify(ok ? 'Customer payment link copied.' : 'Copy not available in this browser.');
  };

  const destinationLabel = (qr: QrCodeType) => {
    const d = dests.find((x) => x.id === qr.destinationId);
    if (!d) return 'General business QR';
    if (d.type === 'paybill') return `PayBill ${d.number} · Acc ${d.accountRef ?? '—'}`;
    return `${METHOD_LABELS[d.type]} · ${d.number}`;
  };

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title="QR Code Generator"
        subtitle="Create branded QR codes that open your merchant payment page. One per destination, or one general business QR."
        right={<Badge label={activeMode === 'demo' ? 'DEMO DATA' : 'REAL DATA'} tone={activeMode === 'demo' ? 'demo' : 'neon'} dot />}
      />

      {toast ? (
        <View style={styles.toast}><Check color={colors.neon} size={16} /><Text style={styles.toastText}>{toast}</Text></View>
      ) : null}

      <View style={[styles.topRow, { flexDirection: desktop ? 'row' : 'column' }]}>
        <Card style={{ flex: 1.15, gap: spacing.lg }}>
          <View style={styles.headRow}>
            <View style={styles.iconBox}><Sparkles color={colors.neon} size={18} /></View>
            <View>
              <Text style={styles.title}>New QR code</Text>
              <Text style={styles.sub}>Choose what the QR should open.</Text>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.fieldLabel}>Payment destination</Text>
            <View style={styles.chipWrap}>
              <Pressable style={[styles.chip, destinationId === 'general' && styles.chipActive]} onPress={() => setDestinationId('general')}>
                <Text style={[styles.chipText, destinationId === 'general' && styles.chipTextActive]}>General business QR</Text>
              </Pressable>
              {dests.map((d) => (
                <Pressable key={d.id} style={[styles.chip, destinationId === d.id && styles.chipActive]} onPress={() => setDestinationId(d.id)}>
                  <Text style={[styles.chipText, destinationId === d.id && styles.chipTextActive]}>
                    {d.type === 'paybill' ? 'PayBill' : d.type === 'pochi' ? 'Pochi' : 'Till'} · {d.number}
                  </Text>
                </Pressable>
              ))}
            </View>
            {dests.length === 0 ? (
              <Text style={styles.warnText}>You have no payment destinations yet. Add one in Business Profile first.</Text>
            ) : null}
          </View>

          <Input label="QR label" value={label} onChangeText={setLabel} placeholder="e.g. Counter Till QR" hint="A short internal name so you can tell your QR codes apart." />
          <Input label="Printed caption" value={caption} onChangeText={setCaption} placeholder="e.g. Scan to pay with M-Pesa" hint="Appears under the QR on your customer page and posters." />

          <View style={{ gap: 8 }}>
            <View style={styles.headRow}>
              <Palette color={colors.muted} size={15} />
              <Text style={styles.fieldLabel}>Brand colours</Text>
            </View>
            <Text style={styles.miniLabel}>QR colour</Text>
            <View style={styles.swatchRow}>
              {FG_PRESETS.map((c) => (
                <Pressable key={c} style={[styles.swatch, { backgroundColor: c }, fg === c && styles.swatchActive]} onPress={() => setFg(c)}>
                  {fg === c ? <Check color={colors.neon} size={14} /> : null}
                </Pressable>
              ))}
            </View>
            <Text style={styles.miniLabel}>Background</Text>
            <View style={styles.swatchRow}>
              {BG_PRESETS.map((c) => (
                <Pressable key={c} style={[styles.swatch, { backgroundColor: c, borderColor: colors.border }, bg === c && styles.swatchActive]} onPress={() => setBg(c)}>
                  {bg === c ? <Check color={colors.neonDim} size={14} /> : null}
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable style={styles.switchRow} onPress={() => setShowLogo((v) => !v)}>
            {showLogo ? <ToggleRight color={colors.neon} size={26} /> : <ToggleLeft color={colors.muted2} size={26} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Show my business logo on posters</Text>
              <Text style={styles.switchHint}>{vendor.logo} {vendor.businessName}</Text>
            </View>
          </Pressable>

          <Button label="Generate QR code" size="lg" icon={<QrCode color={colors.navy} size={18} />} onPress={generate} fullWidth />
        </Card>

        <Card style={{ flex: 0.85, gap: 16 }}>
          <View style={styles.headRow}>
            <View style={styles.iconBox}><ScanLine color={colors.neon} size={18} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Live preview</Text>
              <Text style={styles.sub}>Scannable preview of your selection</Text>
            </View>
          </View>
          <View style={styles.previewBox}>
            <View style={styles.previewBrandRow}>
              <Text style={styles.previewBrand}>TECHLABS <Text style={{ color: colors.neon }}>FINTECH</Text></Text>
              {activeMode === 'demo' ? <Badge label="DEMO" tone="demo" /> : null}
            </View>
            <Text style={styles.previewLogo}>{vendor.logo}</Text>
            <Text style={styles.previewBiz}>{vendor.businessName}</Text>
            <Text style={styles.previewCaption}>{caption || 'Scan to pay'}</Text>
            <QrImage value={payloadPreview} size={desktop ? 190 : 170} dark={fg} light={bg} />
            <Text style={styles.previewDest}>
              {destinationId === 'general'
                ? 'General business QR'
                : (() => {
                    const d = dests.find((x) => x.id === destinationId);
                    if (!d) return 'Select a destination';
                    return d.type === 'paybill' ? `PayBill ${d.number} · Acc ${d.accountRef ?? '—'}` : `${METHOD_LABELS[d.type]} ${d.number}`;
                  })()}
            </Text>
            <Text style={styles.previewNote}>Preview ref TLF-PREVIEW · final QR gets a unique ref</Text>
          </View>
        </Card>
      </View>

      <View style={{ gap: spacing.md }}>
        <View style={styles.listHead}>
          <Text style={styles.sectionTitle}>Your QR codes ({qrs.length})</Text>
          <Text style={styles.sectionSub}>Download, print, copy the customer link, regenerate or deactivate.</Text>
        </View>

        {qrs.length === 0 ? (
          <Card>
            <EmptyState
              icon={<QrCode color={colors.neon} size={22} />}
              title="No QR codes generated yet"
              message="Pick a destination above and generate your first merchant QR code."
            />
          </Card>
        ) : (
          <View style={styles.qrGrid}>
            {qrs.map((qr) => {
              const dest = dests.find((d) => d.id === qr.destinationId);
              return (
                <Card key={qr.id} style={styles.qrCard}>
                  <View style={styles.qrTop}>
                    <QrImage value={qrDisplayValue(qr)} size={96} dark={qr.branding.fg} light={qr.branding.bg} />
                    <View style={{ flex: 1, gap: 5 }}>
                      <Text style={styles.qrLabel} numberOfLines={1}>{qr.label}</Text>
                      <Text style={styles.qrDest} numberOfLines={2}>{destinationLabel(qr)}</Text>
                      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                        <Badge label={qr.status === 'active' ? 'Active' : 'Inactive'} tone={qr.status === 'active' ? 'neon' : 'muted'} dot />
                        {qr.mode === 'demo' ? <Badge label="DEMO" tone="demo" /> : null}
                      </View>
                      <Text style={styles.qrRef}>{qr.merchantRef} · {formatDate(qr.createdAt)}</Text>
                    </View>
                  </View>

                  <View style={styles.qrActions}>
                    <Button label="PNG" size="sm" variant="secondary" icon={<Download color={colors.neon} size={13} />} loading={busy === `png-${qr.id}`} onPress={() => handlePng(qr)} />
                    <Button label="A4 PDF" size="sm" variant="secondary" icon={<FileDown color={colors.neon} size={13} />} loading={busy === `pdf-${qr.id}`} onPress={() => handlePdf(qr)} />
                    <Button label="Poster" size="sm" variant="secondary" icon={<Printer color={colors.neon} size={13} />} onPress={() => router.push(`/poster?qr=${qr.id}` as any)} />
                    <Button label="Copy link" size="sm" variant="ghost" icon={<Link2 color={colors.muted} size={13} />} onPress={() => handleCopy(qr)} />
                  </View>
                  <View style={styles.qrActions}>
                    <Button label="View customer page" size="sm" variant="ghost" icon={<ScanLine color={colors.muted} size={13} />} onPress={() => router.push(`/pay/${qr.merchantRef}` as any)} />
                    <View style={{ flex: 1 }} />
                    <Button
                      label="Regenerate"
                      size="sm"
                      variant="ghost"
                      icon={<RefreshCw color={colors.muted} size={13} />}
                      onPress={() => { regenerateQrCode(qr.id); notify('QR regenerated with a new merchant reference.'); }}
                    />
                    <Button
                      label={qr.status === 'active' ? 'Deactivate' : 'Activate'}
                      size="sm"
                      variant={qr.status === 'active' ? 'danger' : 'secondary'}
                      onPress={() => {
                        updateQrCode(qr.id, { status: qr.status === 'active' ? 'inactive' : 'active' });
                        notify(qr.status === 'active' ? 'QR code deactivated.' : 'QR code activated.');
                      }}
                    />
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </View>

      <Card style={styles.helpCard}>
        <FileText color={colors.neon} size={20} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.helpTitle}>Where should you place your QR?</Text>
          <Text style={styles.helpText}>
            Print counter-sized codes for the till, A5 sheets for tables, and A4 posters for entrances. Every QR opens a
            page showing your business name and exact payment number — customers confirm the amount in their own M-Pesa app.
          </Text>
        </View>
        <Button label="Open poster designer" variant="secondary" size="sm" onPress={() => router.push('/poster')} />
      </Card>

      <Card style={[styles.helpCard, { borderColor: colors.neonBorder }]}>
        <Smartphone color={colors.neon} size={20} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.helpTitle}>Want a code the M-PESA app scans directly?</Text>
          <Text style={styles.helpText}>
            The M-PESA QR generator creates the official scan format (BG / PB / SM) that opens the M-PESA app with your
            number — and amount — already filled in. No Daraja API needed.
          </Text>
        </View>
        <Button label="Open M-PESA QR" size="sm" onPress={() => router.push('/mpesa-qr')} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md,
  },
  toastText: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  topRow: { gap: spacing.lg, alignItems: 'stretch' },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 38, height: 38, borderRadius: 11, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  title: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  sub: { color: colors.muted2, fontSize: 11, marginTop: 2 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: font.semi },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2,
    borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: font.semi },
  chipTextActive: { color: colors.navy, fontWeight: font.bold },
  warnText: { color: colors.warning, fontSize: 11 },
  miniLabel: { color: colors.muted2, fontSize: 10, marginTop: 2 },
  swatchRow: { flexDirection: 'row', gap: 9, flexWrap: 'wrap' },
  swatch: {
    width: 34, height: 34, borderRadius: 9, borderWidth: 1, borderColor: 'transparent',
    alignItems: 'center', justifyContent: 'center',
  },
  swatchActive: { borderColor: colors.neon, borderWidth: 2 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.navy2, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.borderSoft },
  switchTitle: { color: colors.text, fontSize: 12, fontWeight: font.semi },
  switchHint: { color: colors.muted2, fontSize: 10, marginTop: 2 },
  previewBox: {
    alignItems: 'center', gap: 8, backgroundColor: colors.navy2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg,
  },
  previewBrandRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center' },
  previewBrand: { color: colors.white, fontSize: 10, fontWeight: font.black, letterSpacing: 0.4 },
  previewLogo: { fontSize: 28 },
  previewBiz: { color: colors.white, fontSize: 15, fontWeight: font.bold, textAlign: 'center' },
  previewCaption: { color: colors.neon, fontSize: 11, fontWeight: font.semi },
  previewDest: { color: colors.white, fontSize: 12, fontWeight: font.bold, textAlign: 'center', marginTop: 4 },
  previewNote: { color: colors.muted2, fontSize: 9, textAlign: 'center' },
  listHead: { gap: 3 },
  sectionTitle: { color: colors.white, fontSize: 18, fontWeight: font.bold },
  sectionSub: { color: colors.muted2, fontSize: 12 },
  qrGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  qrCard: { flex: 1, minWidth: 300, gap: 12 },
  qrTop: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  qrLabel: { color: colors.white, fontSize: 14, fontWeight: font.bold },
  qrDest: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  qrRef: { color: colors.muted2, fontSize: 9, letterSpacing: 0.3 },
  qrActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  helpCard: { flexDirection: 'row', gap: 14, alignItems: 'center', flexWrap: 'wrap' },
  helpTitle: { color: colors.white, fontSize: 14, fontWeight: font.bold },
  helpText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
