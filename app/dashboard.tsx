import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight, ArrowUpRight, BarChart3, BookOpen, CircleDollarSign, Clock3, Download, FileText,
  LifeBuoy, Plus, QrCode, ReceiptText, ScanLine, ShieldCheck, Smartphone, TrendingUp, UserRound, Wallet,
} from 'lucide-react-native';
import { DashboardShell } from '@/components/DashboardShell';
import { RequireVendor } from '@/components/Gates';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/Section';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { BarChart, MethodBreakdown } from '@/components/Charts';
import { TransactionRow } from '@/components/TransactionList';
import { QrImage } from '@/components/QrImage';
import { colors, font, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { computeStats } from '@/lib/stats';
import { formatKES, formatNumber } from '@/lib/format';
import { METHOD_LABELS } from '@/lib/types';
import { qrDisplayValue } from '@/lib/qr';

export default function DashboardScreen() {
  return (
    <RequireVendor>
      {() => (
        <DashboardShell>
          <DashboardContent />
        </DashboardShell>
      )}
    </RequireVendor>
  );
}

function DashboardContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const router = useRouter();
  const { currentVendor, activeMode, transactions, qrCodes, destinations, updateTransactionStatus } = useApp();

  const vendor = currentVendor!;
  const tx = useMemo(
    () => transactions.filter((t) => t.vendorId === vendor.id && t.mode === activeMode).sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [transactions, vendor.id, activeMode],
  );
  const stats = useMemo(() => computeStats(tx), [tx]);
  const qrs = qrCodes.filter((q) => q.vendorId === vendor.id && q.mode === activeMode);
  const dests = destinations.filter((d) => d.vendorId === vendor.id && d.mode === activeMode);
  const recent = tx.slice(0, 5);

  const methodData = [
    { label: METHOD_LABELS.till, amount: stats.byMethod.till.amount, count: stats.byMethod.till.count, color: colors.neon },
    { label: METHOD_LABELS.paybill, amount: stats.byMethod.paybill.amount, count: stats.byMethod.paybill.count, color: colors.blue },
    { label: METHOD_LABELS.pochi, amount: stats.byMethod.pochi.amount, count: stats.byMethod.pochi.count, color: colors.warning },
  ];

  const profileComplete = [vendor.businessName, vendor.location, vendor.county, vendor.category, vendor.logo, vendor.phone].filter(Boolean).length;

  const FEATURES = [
    { icon: QrCode, title: 'QR generator', detail: 'Create a Till, PayBill, Pochi or general QR', href: '/qr', primary: true },
    { icon: Smartphone, title: 'M-PESA QR (real)', detail: 'Scan-to-pay code the M-PESA app reads', href: '/mpesa-qr', primary: true },
    { icon: ScanLine, title: 'Poster designer', detail: 'Print A4, A5 and counter posters', href: '/poster', primary: true },
    { icon: ReceiptText, title: 'Record a payment', detail: 'Save a transaction code manually', href: '/transactions?new=1', primary: true },
    { icon: FileText, title: 'Transactions', detail: 'Filter, verify and export records', href: '/transactions' },
    { icon: Download, title: 'Export & reconcile', detail: 'PDF and Excel for your accountant', href: '/transactions' },
    { icon: Smartphone, title: 'Payment instructions', detail: 'Till, PayBill and Pochi step-by-step', href: '/instructions' },
    { icon: UserRound, title: 'Business profile', detail: `${profileComplete}/6 details complete · ${dests.length} destination(s)`, href: '/profile' },
    { icon: BookOpen, title: 'How it works', detail: 'The full scan-to-pay journey', href: '/how-it-works' },
    { icon: LifeBuoy, title: 'Support', detail: 'Get help or browse FAQs', href: '/support' },
  ];

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title={`Karibu, ${vendor.fullName.split(' ')[0]} 👋`}
        subtitle={`${vendor.businessName} · ${vendor.county} · ${activeMode === 'demo' ? 'Demo environment' : 'Real environment'}`}
        right={
          <>
            <Button label="Record payment" variant="secondary" icon={<Plus color={colors.neon} size={16} />} onPress={() => router.push('/transactions?new=1')} />
            <Button label="New QR code" icon={<QrCode color={colors.navy} size={16} />} onPress={() => router.push('/qr')} />
          </>
        }
      />

      <View style={styles.statsRow}>
        <StatCard label="Total recorded" value={formatKES(stats.total)} sub={`${formatNumber(stats.count)} records`} icon={<Wallet color={colors.neon} size={16} />} />
        <StatCard label="This month" value={formatKES(stats.month)} sub={`${formatNumber(stats.monthCount)} records`} icon={<TrendingUp color={colors.blue} size={16} />} accent={colors.blue} />
        <StatCard label="Awaiting verification" value={formatKES(stats.awaiting)} sub={`${tx.filter((t) => t.status === 'awaiting').length} to reconcile`} icon={<Clock3 color={colors.warning} size={16} />} accent={colors.warning} />
        <StatCard label="Active QR codes" value={`${qrs.filter((q) => q.status === 'active').length}`} sub={`${qrs.length} generated`} icon={<QrCode color={colors.neon} size={16} />} />
      </View>

      <View style={{ gap: spacing.md }}>
        <View style={styles.hubHead}>
          <View>
            <Text style={styles.cardTitle}>All features</Text>
            <Text style={styles.cardSub}>Everything in your workspace, one tap away.</Text>
          </View>
          <Badge label={`${FEATURES.length} tools`} tone="muted" />
        </View>
        <View style={styles.hubGrid}>
          {FEATURES.map((q) => (
            <Pressable
              key={q.title}
              onPress={() => router.push(q.href as any)}
              style={({ hovered }: any) => [styles.hubCard, q.primary && styles.hubCardPrimary, hovered && { borderColor: colors.neonBorder, transform: [{ translateY: -2 }] }]}
            >
              <View style={[styles.quickIcon, q.primary && { backgroundColor: colors.neon, borderColor: colors.neon }]}>
                <q.icon color={q.primary ? colors.navy : colors.neon} size={18} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={styles.quickTitle}>{q.title}</Text>
                <Text style={styles.quickText}>{q.detail}</Text>
              </View>
              <ArrowUpRight color={colors.muted2} size={15} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.mainRow, { flexDirection: desktop ? 'row' : 'column' }]}>
        <Card style={{ flex: 1.6, gap: spacing.lg }}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Collections · last 7 days</Text>
              <Text style={styles.cardSub}>{formatKES(stats.last7.reduce((s, d) => s + d.amount, 0))} recorded this week</Text>
            </View>
            <Badge label="LIVE RECORDS" tone="neon" dot />
          </View>
          <BarChart data={stats.last7} height={130} />
          <View style={styles.chartFoot}>
            <Text style={styles.chartFootText}>
              {activeMode === 'demo' ? 'Sample analytics from demo payment records.' : 'Based on payment records you entered manually.'}
            </Text>
            <Pressable onPress={() => router.push('/transactions')}><Text style={styles.linkText}>View all records →</Text></Pressable>
          </View>
        </Card>

        <Card style={{ flex: 1, gap: spacing.lg }}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Payment methods</Text>
            <BarChart3 color={colors.muted2} size={16} />
          </View>
          <MethodBreakdown data={methodData} />
          <View style={styles.methodFoot}>
            <View style={styles.secureRow}>
              <ShieldCheck color={colors.neon} size={14} />
              <Text style={styles.secureText}>Payments settle directly to your M-Pesa</Text>
            </View>
          </View>
        </Card>
      </View>

      <View style={[styles.mainRow, { flexDirection: desktop ? 'row' : 'column' }]}>
        <Card style={{ flex: 1.6, gap: 12 }}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Recent payment records</Text>
              <Text style={styles.cardSub}>{formatNumber(tx.length)} total records in this environment</Text>
            </View>
            <Pressable onPress={() => router.push('/transactions')}><Text style={styles.linkText}>See all</Text></Pressable>
          </View>
          {recent.length === 0 ? (
            <EmptyState
              icon={<ReceiptText color={colors.neon} size={22} />}
              title="No payment records yet"
              message="When a customer pays, record the M-Pesa transaction code here to start tracking collections."
              action={<Button label="Record your first payment" size="sm" onPress={() => router.push('/transactions?new=1')} />}
            />
          ) : (
            recent.map((t) => (
              <TransactionRow key={t.id} tx={t} onPress={() => router.push('/transactions')} />
            ))
          )}
          {tx.filter((t) => t.status === 'awaiting').length > 0 ? (
            <View style={styles.awaitingBox}>
              <Clock3 color={colors.warning} size={16} />
              <Text style={styles.awaitingText}>
                {tx.filter((t) => t.status === 'awaiting').length} record(s) awaiting your verification. Check your official M-Pesa statement, then mark them verified.
              </Text>
              <Button label="Review" size="sm" variant="secondary" onPress={() => router.push('/transactions')} />
            </View>
          ) : null}
        </Card>

        <Card style={{ flex: 1, gap: 14 }}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Your QR codes</Text>
            <Pressable onPress={() => router.push('/qr')}><Text style={styles.linkText}>Manage</Text></Pressable>
          </View>
          {qrs.length === 0 ? (
            <EmptyState
              icon={<QrCode color={colors.neon} size={22} />}
              title="No QR codes yet"
              message="Generate your first merchant QR code to start accepting scan-to-pay customers."
              action={<Button label="Generate QR" size="sm" onPress={() => router.push('/qr')} />}
            />
          ) : (
            <>
              {qrs.slice(0, 2).map((q) => {
                const dest = dests.find((d) => d.id === q.destinationId) ?? null;
                return (
                  <View key={q.id} style={styles.qrMini}>
                    <QrImage value={qrDisplayValue(q)} size={74} dark={q.branding.fg} light={q.branding.bg} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.qrMiniTitle} numberOfLines={1}>{q.label}</Text>
                      <Text style={styles.qrMiniMeta}>{q.merchantRef}</Text>
                      <Badge label={q.status === 'active' ? 'Active' : 'Inactive'} tone={q.status === 'active' ? 'neon' : 'muted'} />
                    </View>
                  </View>
                );
              })}
              <Button label="Open QR generator" variant="secondary" size="sm" onPress={() => router.push('/qr')} rightIcon={<ArrowRight color={colors.text} size={14} />} />
            </>
          )}
        </Card>
      </View>

      <Card style={styles.reconcileCard}>
        <View style={styles.reconcileTop}>
          <View style={styles.reconcileIcon}><FileText color={colors.blue} size={20} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Reconciliation snapshot</Text>
            <Text style={styles.cardSub}>Merchant verification only — not independent Safaricom verification.</Text>
          </View>
        </View>
        <View style={styles.statusGrid}>
          {[
            { label: 'Verified by merchant', amount: stats.verified, count: tx.filter((t) => t.status === 'verified').length, color: colors.neon },
            { label: 'Awaiting verification', amount: stats.awaiting, count: tx.filter((t) => t.status === 'awaiting').length, color: colors.warning },
            { label: 'Recorded', amount: stats.recorded, count: tx.filter((t) => t.status === 'recorded').length, color: colors.blue },
            { label: 'Rejected', amount: stats.rejected, count: tx.filter((t) => t.status === 'rejected').length, color: colors.danger },
          ].map((s) => (
            <View key={s.label} style={styles.statusCell}>
              <View style={[styles.statusDot, { backgroundColor: s.color }]} />
              <Text style={styles.statusLabel}>{s.label}</Text>
              <Text style={styles.statusValue}>{formatKES(s.amount)}</Text>
              <Text style={styles.statusCount}>{s.count} records</Text>
            </View>
          ))}
        </View>
        <View style={styles.exportRow}>
          <CircleDollarSign color={colors.neon} size={15} />
          <Text style={styles.exportText}>Keep your records ready for your accountant.</Text>
          <Button label="Export records" size="sm" variant="secondary" onPress={() => router.push('/transactions')} />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  hubHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' },
  hubGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  hubCard: {
    flexGrow: 1, flexBasis: 280, minWidth: 240, flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft,
    borderRadius: radius.lg, padding: spacing.lg,
  },
  hubCardPrimary: { borderColor: colors.neonBorder, backgroundColor: 'rgba(61,255,162,0.05)' },
  quickIcon: {
    width: 38, height: 38, borderRadius: 11, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  quickTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  quickText: { color: colors.muted2, fontSize: 11, marginTop: 2 },
  mainRow: { gap: spacing.lg, alignItems: 'stretch' },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' },
  cardTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  cardSub: { color: colors.muted2, fontSize: 11, marginTop: 3 },
  chartFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  chartFootText: { color: colors.muted2, fontSize: 10 },
  linkText: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  methodFoot: { borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: 12 },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  secureText: { color: colors.muted2, fontSize: 10 },
  awaitingBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.warningSoft,
    borderWidth: 1, borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.md, flexWrap: 'wrap',
  },
  awaitingText: { color: colors.warning, fontSize: 11, flex: 1, minWidth: 160, lineHeight: 16 },
  qrMini: {
    flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.navy2,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderSoft, padding: 10,
  },
  qrMiniTitle: { color: colors.white, fontSize: 12, fontWeight: font.bold },
  qrMiniMeta: { color: colors.muted2, fontSize: 10 },
  reconcileCard: { gap: 16 },
  reconcileTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  reconcileIcon: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft,
    borderWidth: 1, borderColor: 'rgba(77,163,255,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statusCell: {
    flex: 1, minWidth: 140, backgroundColor: colors.navy2, borderRadius: radius.md,
    padding: spacing.md, gap: 3, borderWidth: 1, borderColor: colors.borderSoft,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 4 },
  statusLabel: { color: colors.muted, fontSize: 10 },
  statusValue: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  statusCount: { color: colors.muted2, fontSize: 10 },
  exportRow: { flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: 14 },
  exportText: { color: colors.muted2, fontSize: 11, flex: 1, minWidth: 160 },
});
