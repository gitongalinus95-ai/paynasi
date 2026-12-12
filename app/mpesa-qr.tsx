import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import {
  CheckCircle2, Copy, Download, FileText, Info, Printer, ScanLine, ShieldCheck, Smartphone,
} from 'lucide-react-native';
import { DashboardShell } from '@/components/DashboardShell';
import { RequireVendor } from '@/components/Gates';
import { MpesaQrCard } from '@/components/MpesaQrCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/Section';
import { colors, font, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { METHOD_LABELS } from '@/lib/types';
import {
  buildMpesaPayload, MpesaQrType, mpesaPayloadLabel, normalizeDigits, sanitizeAmount,
} from '@/lib/mpesaQr';
import { downloadMpesaQrPdf, downloadMpesaQrPng, printMpesaQrPoster } from '@/lib/mpesaQrExport';
import { copyText } from '@/lib/share';

export default function MpesaQrScreen() {
  return (
    <RequireVendor>
      {() => (
        <DashboardShell>
          <MpesaQrContent />
        </DashboardShell>
      )}
    </RequireVendor>
  );
}

const TYPE_OPTIONS: { key: MpesaQrType; label: string }[] = [
  { key: 'till', label: 'Till (Buy Goods)' },
  { key: 'paybill', label: 'PayBill' },
  { key: 'phone', label: 'Send Money / Pochi' },
];

function MpesaQrContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const { currentVendor, destinations, activeMode } = useApp();

  const vendor = currentVendor!;
  const dests = destinations.filter((d) => d.vendorId === vendor.id && d.mode === activeMode);

  const [selectedId, setSelectedId] = useState<string | null>(dests[0]?.id ?? null);
  const [manual, setManual] = useState(false);
  const [type, setType] = useState<MpesaQrType>('till');
  const [till, setTill] = useState('');
  const [paybill, setPaybill] = useState('');
  const [account, setAccount] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [toast, setToast] = useState('');

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const selected = selectedId ? dests.find((d) => d.id === selectedId) ?? null : null;

  const payload = useMemo(() => {
    if (!manual && selected) {
      if (selected.type === 'paybill') {
        return buildMpesaPayload({ type: 'paybill', paybillNumber: selected.number, accountNumber: selected.accountRef ?? '', amount });
      }
      if (selected.type === 'pochi') {
        return buildMpesaPayload({ type: 'phone', phoneNumber: selected.number, amount });
      }
      return buildMpesaPayload({ type: 'till', tillNumber: selected.number, amount });
    }
    return buildMpesaPayload({ type, tillNumber: till, paybillNumber: paybill, accountNumber: account, phoneNumber: phone, amount });
  }, [manual, selected, type, till, paybill, account, phone, amount]);

  const line = useMemo(() => {
    if (!manual && selected) {
      return selected.type === 'paybill'
        ? `PayBill ${selected.number} · Acc ${selected.accountRef ?? '—'}`
        : `${METHOD_LABELS[selected.type]} ${selected.number}`;
    }
    if (type === 'paybill') return `PayBill ${paybill || '—'} · Acc ${account || '—'}`;
    if (type === 'phone') return `Send Money ${phone || '—'}`;
    return `Till ${till || '—'}`;
  }, [manual, selected, type, paybill, account, phone, till]);

  const amountNum = Number(sanitizeAmount(amount));
  const amountLabel = amountNum > 0 ? `KES ${amountNum.toLocaleString()}` : undefined;

  const meta = { businessName: vendor.businessName, line, amountLabel };

  const run = async (fn: () => Promise<void> | void) => {
    if (!payload) {
      notify('Add the payment details first to build a real M-PESA QR.');
      return;
    }
    await fn();
  };

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title="M-PESA QR generator"
        subtitle="Create a real M-PESA-scannable QR. Customers open the M-PESA app, tap Scan QR, and the payment opens pre-filled."
        right={<Badge label={activeMode === 'demo' ? 'DEMO MODE' : 'REAL MODE'} tone={activeMode === 'demo' ? 'demo' : 'neon'} dot />}
      />

      {toast ? (
        <View style={styles.toast}><CheckCircle2 color={colors.neon} size={15} /><Text style={styles.toastText}>{toast}</Text></View>
      ) : null}

      <View style={[styles.layout, { flexDirection: desktop ? 'row' : 'column' }]}>
        <View style={{ flex: 1.15, gap: spacing.lg }}>
          <Card style={{ gap: 14 }}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Payment destination</Text>
              <View style={styles.toggle}>
                <Pressable style={[styles.toggleBtn, !manual && styles.toggleActive]} onPress={() => setManual(false)}>
                  <Text style={[styles.toggleText, !manual && styles.toggleTextActive]}>Saved</Text>
                </Pressable>
                <Pressable style={[styles.toggleBtn, manual && styles.toggleActive]} onPress={() => setManual(true)}>
                  <Text style={[styles.toggleText, manual && styles.toggleTextActive]}>Manual</Text>
                </Pressable>
              </View>
            </View>

            {!manual ? (
              dests.length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>No saved destinations in this environment yet.</Text>
                  <Button label="Enter details manually" size="sm" variant="secondary" onPress={() => setManual(true)} />
                </View>
              ) : (
                <View style={styles.destList}>
                  {dests.map((d) => {
                    const active = selectedId === d.id;
                    return (
                      <Pressable key={d.id} style={[styles.destCard, active && styles.destCardActive]} onPress={() => setSelectedId(d.id)}>
                        <View style={[styles.radio, active && styles.radioActive]}>{active ? <View style={styles.radioDot} /> : null}</View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.destType, active && { color: colors.neon }]}>{METHOD_LABELS[d.type]}</Text>
                          <Text style={styles.destNumber}>{d.number}</Text>
                          {d.type === 'paybill' ? <Text style={styles.destAcc}>Acc {d.accountRef ?? '—'}</Text> : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )
            ) : (
              <View style={{ gap: 12 }}>
                <View style={styles.typeRow}>
                  {TYPE_OPTIONS.map((o) => (
                    <Pressable key={o.key} style={[styles.typeChip, type === o.key && styles.typeChipActive]} onPress={() => setType(o.key)}>
                      <Text style={[styles.typeChipText, type === o.key && { color: colors.navy }]}>{o.label}</Text>
                    </Pressable>
                  ))}
                </View>
                {type === 'till' ? (
                  <Input label="Till number" required value={till} onChangeText={(t) => setTill(normalizeDigits(t))} placeholder="e.g. 5522114" keyboardType="number-pad" />
                ) : null}
                {type === 'paybill' ? (
                  <>
                    <Input label="PayBill number" required value={paybill} onChangeText={(t) => setPaybill(normalizeDigits(t))} placeholder="e.g. 522800" keyboardType="number-pad" />
                    <Input label="Account number" required value={account} onChangeText={setAccount} placeholder="e.g. INV-2041" autoCapitalize="characters" />
                  </>
                ) : null}
                {type === 'phone' ? (
                  <Input label="Phone / Pochi number" required value={phone} onChangeText={(t) => setPhone(t.replace(/[^0-9+ ]/g, ''))} placeholder="e.g. 0712 345 678" keyboardType="phone-pad" />
                ) : null}
              </View>
            )}
          </Card>

          <Card style={{ gap: 14 }}>
            <View>
              <Text style={styles.cardTitle}>Amount (optional)</Text>
              <Text style={styles.cardSub}>Leave blank so the customer enters any amount. Add an amount to lock it into the QR.</Text>
            </View>
            <View style={styles.amountRow}>
              <Input
                value={amount}
                onChangeText={(t) => setAmount(sanitizeAmount(t))}
                placeholder="0"
                keyboardType="decimal-pad"
                prefix="KES"
                containerStyle={{ flex: 1 }}
              />
              <View style={styles.amountBtns}>
                {['', '100', '500', '1000'].map((v) => (
                  <Pressable key={v || 'any'} style={[styles.amountChip, amount === v && styles.amountChipActive]} onPress={() => setAmount(v)}>
                    <Text style={[styles.amountChipText, amount === v && { color: colors.navy }]}>{v === '' ? 'Any' : v}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>

          <View style={styles.explain}>
            <Info color={colors.warning} size={16} />
            <Text style={styles.explainText}>
              This QR uses the official M-PESA scan format (<Text style={styles.mono}>BG|till|amount</Text>,{' '}
              <Text style={styles.mono}>PB|paybill|amount|acc</Text>, <Text style={styles.mono}>SM|phone|amount</Text>).
              It works with the M-PESA app's built-in scanner — no Daraja API and no keys needed. TECHLABS FINTECH
              never processes the payment or sees the customer's PIN.
            </Text>
          </View>
        </View>

        <View style={{ flex: 0.85, gap: spacing.lg }}>
          <Card style={{ gap: 14, alignItems: 'center' }}>
            <View style={styles.previewHead}>
              <Text style={styles.cardTitle}>Live preview</Text>
              <Badge label="M-PESA" tone="neon" dot />
            </View>

            {payload ? (
              <MpesaQrCard payload={payload} businessName={vendor.businessName} amountLabel={amountLabel} size={desktop ? 220 : 200} />
            ) : (
              <View style={styles.previewEmpty}>
                <ScanLine color={colors.muted2} size={30} />
                <Text style={styles.previewEmptyText}>Add valid payment details to see your QR.</Text>
              </View>
            )}

            {payload ? (
              <View style={styles.payloadBox}>
                <Text style={styles.payloadLabel}>{mpesaPayloadLabel(payload)}</Text>
                <Text style={styles.payloadValue} numberOfLines={1}>{payload}</Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Button label="Download PNG" icon={<Download color={colors.navy} size={16} />} onPress={() => run(() => downloadMpesaQrPng(payload!, meta))} fullWidth />
              <Button label="Download PDF (A4)" variant="secondary" icon={<FileText color={colors.neon} size={16} />} onPress={() => run(() => downloadMpesaQrPdf(payload!, meta, 'a4'))} fullWidth />
              <Button label="Print poster" variant="secondary" icon={<Printer color={colors.neon} size={16} />} onPress={() => run(() => printMpesaQrPoster(payload!, meta, 'A4'))} fullWidth />
              <Button label="Copy scan data" variant="ghost" icon={<Copy color={colors.text} size={16} />} onPress={() => run(async () => { const ok = await copyText(payload!); notify(ok ? 'Scan data copied.' : 'Copy not available.'); })} fullWidth />
            </View>
          </Card>

          <Card style={styles.helpCard}>
            <Smartphone color={colors.neon} size={18} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.helpTitle}>How customers use it</Text>
              <Text style={styles.helpText}>1. Open the M-PESA app · 2. Tap <Text style={{ fontWeight: font.bold }}>Scan QR</Text> · 3. Point at the code. The {amountLabel ? 'amount and destination' : 'destination'} open pre-filled — they just confirm with their PIN.</Text>
            </View>
          </Card>

          <View style={styles.secureRow}>
            <ShieldCheck color={colors.neon} size={14} />
            <Text style={styles.secureText}>No API keys · No fund holding · No PIN requests</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: 10 },
  toastText: { color: colors.neon, fontSize: 12 },
  layout: { gap: spacing.lg, alignItems: 'flex-start' },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  cardTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  cardSub: { color: colors.muted2, fontSize: 11, marginTop: 3 },
  toggle: { flexDirection: 'row', gap: 4, backgroundColor: colors.navy2, borderRadius: radius.pill, padding: 3, borderWidth: 1, borderColor: colors.borderSoft },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  toggleActive: { backgroundColor: colors.neon },
  toggleText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  toggleTextActive: { color: colors.navy },
  destList: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  destCard: { flex: 1, minWidth: 180, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: 12 },
  destCardActive: { borderColor: colors.neon, backgroundColor: 'rgba(61,255,162,0.06)' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: colors.neon },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.neon },
  destType: { color: colors.muted, fontSize: 10, fontWeight: font.semi },
  destNumber: { color: colors.white, fontSize: 15, fontWeight: font.black },
  destAcc: { color: colors.muted2, fontSize: 10, marginTop: 1 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 16 },
  emptyText: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  typeChipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  typeChipText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  amountRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap' },
  amountBtns: { flexDirection: 'row', gap: 6 },
  amountChip: { paddingHorizontal: 12, paddingVertical: 11, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  amountChipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  amountChipText: { color: colors.muted, fontSize: 12, fontWeight: font.semi },
  explain: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.md },
  explainText: { color: colors.warning, fontSize: 11, lineHeight: 17, flex: 1 },
  mono: { fontFamily: 'monospace' as any, color: colors.warning, fontWeight: font.bold },
  previewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  previewEmpty: { alignItems: 'center', gap: 10, paddingVertical: 40, paddingHorizontal: 20 },
  previewEmptyText: { color: colors.muted2, fontSize: 12, textAlign: 'center' },
  payloadBox: { width: '100%', backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: 10, gap: 3 },
  payloadLabel: { color: colors.muted2, fontSize: 9, fontWeight: font.bold, letterSpacing: 0.6 },
  payloadValue: { color: colors.neon, fontSize: 11, fontFamily: 'monospace' as any },
  actions: { width: '100%', gap: 8 },
  helpCard: { flexDirection: 'row', gap: 11, alignItems: 'flex-start' },
  helpTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  helpText: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: 7, justifyContent: 'center' },
  secureText: { color: colors.muted2, fontSize: 10 },
});
