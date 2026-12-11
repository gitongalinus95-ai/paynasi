import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  CheckCircle2, ChevronDown, Clock3, Download, FileSpreadsheet, FileText, Filter,
  Plus, ReceiptText, Search, ShieldAlert, Trash2, XCircle,
} from 'lucide-react-native';
import { DashboardShell } from '@/components/DashboardShell';
import { RequireVendor } from '@/components/Gates';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/Section';
import { EmptyState } from '@/components/ui/EmptyState';
import { TransactionRow } from '@/components/TransactionList';
import { colors, font, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { dateInputValue, formatDate, formatKES } from '@/lib/format';
import { exportTransactionsExcel, exportTransactionsPdf } from '@/lib/exports';
import { METHOD_LABELS, PaymentMethod, STATUS_LABELS, Transaction, TxStatus } from '@/lib/types';
import { computeStats } from '@/lib/stats';

type Range = 'all' | 'today' | 'week' | 'month';

export default function TransactionsScreen() {
  return (
    <RequireVendor>
      {() => (
        <DashboardShell>
          <TransactionsContent />
        </DashboardShell>
      )}
    </RequireVendor>
  );
}

function TransactionsContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const params = useLocalSearchParams<{ new?: string }>();
  const { currentVendor, activeMode, transactions, addTransaction, updateTransactionStatus, deleteTransaction } = useApp();
  const vendor = currentVendor!;
  const all = useMemo(
    () => transactions.filter((t) => t.vendorId === vendor.id && t.mode === activeMode).sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [transactions, vendor.id, activeMode],
  );

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | TxStatus>('all');
  const [method, setMethod] = useState<'all' | PaymentMethod>('all');
  const [range, setRange] = useState<Range>('all');
  const [showAdd, setShowAdd] = useState(params.new === '1');
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (params.new === '1') setShowAdd(true);
  }, [params.new]);

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const filtered = useMemo(() => {
    const now = new Date();
    const startWeek = new Date(now); startWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7)); startWeek.setHours(0, 0, 0, 0);
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return all.filter((t) => {
      if (status !== 'all' && t.status !== status) return false;
      if (method !== 'all' && t.method !== method) return false;
      const d = new Date(t.date);
      if (range === 'today' && d.toDateString() !== now.toDateString()) return false;
      if (range === 'week' && d < startWeek) return false;
      if (range === 'month' && d < startMonth) return false;
      if (search) {
        const q = search.toLowerCase();
        if (![t.code, t.customerRef, t.description, t.amount.toString()].some((v) => v.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [all, status, method, range, search]);

  const filteredTotal = filtered.reduce((s, t) => s + t.amount, 0);
  const stats = computeStats(all);

  const exportExcel = () => {
    exportTransactionsExcel(filtered, vendor, activeMode);
    notify('Excel export downloaded.');
  };
  const exportPdf = async () => {
    await exportTransactionsPdf(filtered, vendor, activeMode);
    notify('PDF report downloaded.');
  };

  const activeFilters = (status !== 'all' ? 1 : 0) + (method !== 'all' ? 1 : 0) + (range !== 'all' ? 1 : 0);

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title="Payment Records"
        subtitle="Record customer payments manually, then reconcile against your official M-Pesa messages and statements."
        right={
          <>
            <Button label="Excel" variant="secondary" size="sm" icon={<FileSpreadsheet color={colors.neon} size={14} />} onPress={exportExcel} />
            <Button label="PDF" variant="secondary" size="sm" icon={<FileText color={colors.neon} size={14} />} onPress={exportPdf} />
            <Button label="Record payment" size="sm" icon={<Plus color={colors.navy} size={15} />} onPress={() => setShowAdd(true)} />
          </>
        }
      />

      {toast ? <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View> : null}

      <View style={styles.summaryRow}>
        {[
          { label: 'Records shown', value: `${filtered.length}`, sub: `of ${all.length} total` },
          { label: 'Amount shown', value: formatKES(filteredTotal), sub: 'merchant-entered' },
          { label: 'Verified', value: formatKES(stats.verified), sub: 'checked by you' },
          { label: 'Awaiting', value: formatKES(stats.awaiting), sub: 'to reconcile' },
        ].map((s) => (
          <View key={s.label} style={styles.summaryCell}>
            <Text style={styles.summaryLabel}>{s.label}</Text>
            <Text style={styles.summaryValue} numberOfLines={1} adjustsFontSizeToFit>{s.value}</Text>
            <Text style={styles.summarySub}>{s.sub}</Text>
          </View>
        ))}
      </View>

      <Card style={{ gap: spacing.lg }}>
        <View style={[styles.filters, { flexDirection: desktop ? 'row' : 'column', alignItems: desktop ? 'center' : 'stretch' }]}>
          <View style={styles.searchWrap}>
            <Search color={colors.muted2} size={16} />
            <Input value={search} onChangeText={setSearch} placeholder="Search code, reference, description or amount" containerStyle={{ flex: 1 }} style={{ minHeight: 38 }} />
          </View>
          <View style={styles.rangeRow}>
            {(['all', 'today', 'week', 'month'] as Range[]).map((r) => (
              <Pressable key={r} style={[styles.rangeBtn, range === r && styles.rangeBtnActive]} onPress={() => setRange(r)}>
                <Text style={[styles.rangeText, range === r && styles.rangeTextActive]}>{r === 'all' ? 'All time' : r === 'week' ? 'This week' : r === 'month' ? 'This month' : 'Today'}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterChips}>
            <Filter color={colors.muted2} size={14} />
            <Pressable style={[styles.filterChip, status === 'all' && styles.filterChipActive]} onPress={() => setStatus('all')}><Text style={[styles.filterChipText, status === 'all' && styles.filterChipTextActive]}>All statuses</Text></Pressable>
            {(Object.keys(STATUS_LABELS) as TxStatus[]).map((s) => (
              <Pressable key={s} style={[styles.filterChip, status === s && styles.filterChipActive]} onPress={() => setStatus(s)}>
                <Text style={[styles.filterChipText, status === s && styles.filterChipTextActive]}>{STATUS_LABELS[s]}</Text>
              </Pressable>
            ))}
            <View style={styles.vDivider} />
            <Pressable style={[styles.filterChip, method === 'all' && styles.filterChipActive]} onPress={() => setMethod('all')}><Text style={[styles.filterChipText, method === 'all' && styles.filterChipTextActive]}>All methods</Text></Pressable>
            {(['till', 'paybill', 'pochi'] as PaymentMethod[]).map((m) => (
              <Pressable key={m} style={[styles.filterChip, method === m && styles.filterChipActive]} onPress={() => setMethod(m)}>
                <Text style={[styles.filterChipText, method === m && styles.filterChipTextActive]}>{METHOD_LABELS[m]}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<ReceiptText color={colors.neon} size={22} />}
            title={all.length === 0 ? 'No payment records yet' : 'No records match these filters'}
            message={all.length === 0 ? 'Record a customer payment with their M-Pesa transaction code to begin tracking collections.' : 'Try clearing the search or choosing a different status, method or date range.'}
            action={
              all.length === 0 ? (
                <Button label="Record your first payment" size="sm" onPress={() => setShowAdd(true)} />
              ) : (
                <Button label="Clear filters" size="sm" variant="secondary" onPress={() => { setSearch(''); setStatus('all'); setMethod('all'); setRange('all'); }} />
              )
            }
          />
        ) : (
          <View>
            <View style={styles.tableHead}>
              <Text style={styles.tableHeadText}>Transaction</Text>
              <Text style={styles.tableHeadText}>Amount & status</Text>
            </View>
            {filtered.map((t) => (
              <TransactionRow key={t.id} tx={t} onPress={() => setDetail(t)} />
            ))}
          </View>
        )}

        {filtered.length > 0 ? (
          <View style={styles.listFoot}>
            <Text style={styles.listFootText}>{filtered.length} record(s) · {formatKES(filteredTotal)}</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button label="Export Excel" variant="secondary" size="sm" icon={<FileSpreadsheet color={colors.neon} size={13} />} onPress={exportExcel} />
              <Button label="Export PDF" variant="secondary" size="sm" icon={<Download color={colors.neon} size={13} />} onPress={exportPdf} />
            </View>
          </View>
        ) : null}
      </Card>

      <Card style={styles.infoCard}>
        <ShieldAlert color={colors.warning} size={20} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.infoTitle}>Verification is done by you, the merchant</Text>
          <Text style={styles.infoText}>
            TECHLABS FINTECH does not connect to Safaricom to verify transactions. “Verified by merchant” means you checked
            the customer's transaction code against your official M-Pesa messages or statement. It is not independent Safaricom verification.
            Never ask a customer for their M-Pesa PIN.
          </Text>
        </View>
      </Card>

      <AddPaymentModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={(input) => {
          addTransaction(input);
          setShowAdd(false);
          notify('Payment record saved.');
        }}
        activeMode={activeMode}
      />

      <DetailModal
        tx={detail}
        onClose={() => setDetail(null)}
        onStatus={(s) => {
          if (detail) {
            updateTransactionStatus(detail.id, s);
            setDetail({ ...detail, status: s });
            notify(`Status updated to “${STATUS_LABELS[s]}”.`);
          }
        }}
        onDelete={() => {
          if (detail) {
            deleteTransaction(detail.id);
            setDetail(null);
            notify('Payment record deleted.');
          }
        }}
      />
    </View>
  );
}

function AddPaymentModal({
  visible, onClose, onSubmit, activeMode,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: {
    code: string; amount: number; method: PaymentMethod; customerRef: string;
    description: string; date: string; status: TxStatus; source?: 'manual' | 'demo';
  }) => void;
  activeMode: 'real' | 'demo';
}) {
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('till');
  const [customerRef, setCustomerRef] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(dateInputValue());
  const [status, setStatus] = useState<TxStatus>('recorded');
  const [error, setError] = useState('');

  const reset = () => {
    setCode(''); setAmount(''); setMethod('till'); setCustomerRef(''); setDescription('');
    setDate(dateInputValue()); setStatus('recorded'); setError('');
  };

  const submit = () => {
    if (!code.trim() || code.trim().length < 6) return setError('Enter the M-Pesa transaction code (at least 6 characters).');
    const amt = Number(amount);
    if (!amount || isNaN(amt) || amt <= 0) return setError('Enter a valid payment amount greater than zero.');
    const timestamp = new Date(`${date}T12:00:00`).toISOString();
    onSubmit({
      code: code.trim(), amount: amt, method, customerRef, description,
      date: timestamp, status, source: activeMode === 'demo' ? 'demo' : 'manual',
    });
    reset();
  };

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Record a payment"
      subtitle="Enter the details from the customer's M-Pesa confirmation message."
      footer={
        <>
          <Button label="Cancel" variant="ghost" onPress={onClose} />
          <Button label="Save record" onPress={submit} icon={<Plus color={colors.navy} size={15} />} />
        </>
      }
    >
      <View style={{ gap: 14 }}>
        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
        <Input label="M-Pesa transaction code" required value={code} onChangeText={(t) => { setCode(t.toUpperCase()); setError(''); }} placeholder="e.g. RJL4K2M9QA" autoCapitalize="characters" />
        <Input label="Amount (KES)" required value={amount} onChangeText={(t) => { setAmount(t.replace(/[^0-9.]/g, '')); setError(''); }} placeholder="e.g. 2500" keyboardType="decimal-pad" />
        <View style={{ gap: 6 }}>
          <Text style={styles.modalLabel}>Payment method</Text>
          <View style={styles.modalChips}>
            {(['till', 'paybill', 'pochi'] as PaymentMethod[]).map((m) => (
              <Pressable key={m} style={[styles.modalChip, method === m && styles.modalChipActive]} onPress={() => setMethod(m)}>
                <Text style={[styles.modalChipText, method === m && styles.modalChipTextActive]}>{METHOD_LABELS[m]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Input label="Customer reference" value={customerRef} onChangeText={setCustomerRef} placeholder="e.g. INV-2026-318 or phone number" />
        <Input label="Payment description" value={description} onChangeText={setDescription} placeholder="e.g. Lunch order — 4 plates" />
        <Input label="Transaction date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" hint="Use the date shown in your M-Pesa message." />
        <View style={{ gap: 6 }}>
          <Text style={styles.modalLabel}>Initial status</Text>
          <View style={styles.modalChips}>
            {(Object.keys(STATUS_LABELS) as TxStatus[]).map((s) => (
              <Pressable key={s} style={[styles.modalChip, status === s && styles.modalChipActive]} onPress={() => setStatus(s)}>
                <Text style={[styles.modalChipText, status === s && styles.modalChipTextActive]}>{STATUS_LABELS[s]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.modalNote}>
          <ShieldAlert color={colors.warning} size={15} />
          <Text style={styles.modalNoteText}>
            {activeMode === 'demo'
              ? 'Demo Mode: this record is a sample and will be watermarked DEMO.'
              : 'Only record payments you can confirm. Verification means you checked your official M-Pesa records — not Safaricom verification.'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

function DetailModal({
  tx, onClose, onStatus, onDelete,
}: {
  tx: Transaction | null;
  onClose: () => void;
  onStatus: (s: TxStatus) => void;
  onDelete: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <Modal
      visible={!!tx}
      onClose={() => { setConfirmDelete(false); onClose(); }}
      title={tx ? tx.code : 'Payment record'}
      subtitle={tx ? `${formatKES(tx.amount)} · ${formatDate(tx.date)}` : undefined}
      footer={
        <>
          {confirmDelete ? (
            <>
              <Button label="Keep record" variant="secondary" onPress={() => setConfirmDelete(false)} />
              <Button label="Delete permanently" variant="danger" onPress={onDelete} />
            </>
          ) : (
            <>
              <Button label="Delete" variant="danger" icon={<Trash2 color={colors.danger} size={14} />} onPress={() => setConfirmDelete(true)} />
              <Button label="Close" variant="secondary" onPress={onClose} />
            </>
          )}
        </>
      }
    >
      {tx ? (
        <View style={{ gap: 12 }}>
          <View style={styles.detailGrid}>
            {[
              ['Amount', formatKES(tx.amount)],
              ['Method', METHOD_LABELS[tx.method]],
              ['Customer reference', tx.customerRef || '—'],
              ['Description', tx.description || '—'],
              ['Date', formatDate(tx.date)],
              ['Source', tx.source === 'demo' ? 'Demo simulation' : 'Manual record'],
            ].map(([label, value]) => (
              <View key={label} style={styles.detailCell}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            ))}
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.modalLabel}>Update status</Text>
            <View style={styles.modalChips}>
              {(Object.keys(STATUS_LABELS) as TxStatus[]).map((s) => (
                <Pressable key={s} style={[styles.modalChip, tx.status === s && styles.modalChipActive]} onPress={() => onStatus(s)}>
                  <Text style={[styles.modalChipText, tx.status === s && styles.modalChipTextActive]}>{STATUS_LABELS[s]}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.detailHint}>
              Mark “Verified by merchant” only after checking your official M-Pesa message or statement. This is your own reconciliation.
            </Text>
          </View>
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  toast: { backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md },
  toastText: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  summaryCell: {
    flex: 1, minWidth: 150, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft,
    borderRadius: radius.lg, padding: spacing.lg, gap: 3,
  },
  summaryLabel: { color: colors.muted, fontSize: 10, fontWeight: font.semi },
  summaryValue: { color: colors.white, fontSize: 19, fontWeight: font.black, letterSpacing: -0.3 },
  summarySub: { color: colors.muted2, fontSize: 10 },
  filters: { gap: 12 },
  searchWrap: { flex: 1.4, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 240 },
  rangeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  rangeBtn: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2 },
  rangeBtnActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  rangeText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  rangeTextActive: { color: colors.navy, fontWeight: font.bold },
  filterChips: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 2 },
  filterChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt },
  filterChipActive: { borderColor: colors.neon, backgroundColor: colors.neonSoft },
  filterChipText: { color: colors.muted, fontSize: 10, fontWeight: font.semi },
  filterChipTextActive: { color: colors.neon },
  vDivider: { width: 1, height: 20, backgroundColor: colors.border, marginHorizontal: 4 },
  tableHead: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  tableHeadText: { color: colors.muted2, fontSize: 10, fontWeight: font.bold, letterSpacing: 0.6, textTransform: 'uppercase' },
  listFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', paddingTop: 6 },
  listFootText: { color: colors.muted2, fontSize: 11 },
  infoCard: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  infoTitle: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  infoText: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  errorBox: { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: 'rgba(255,92,122,0.35)', borderRadius: radius.sm, padding: 10 },
  errorText: { color: colors.danger, fontSize: 12 },
  modalLabel: { color: colors.text, fontSize: 12, fontWeight: font.semi },
  modalChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  modalChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2 },
  modalChipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  modalChipText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  modalChipTextActive: { color: colors.navy, fontWeight: font.bold },
  modalNote: {
    flexDirection: 'row', gap: 8, backgroundColor: colors.warningSoft, borderWidth: 1,
    borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.md, alignItems: 'flex-start',
  },
  modalNoteText: { color: colors.warning, fontSize: 10.5, lineHeight: 16, flex: 1 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  detailCell: { flex: 1, minWidth: 130, backgroundColor: colors.navy2, borderRadius: radius.md, padding: spacing.md, gap: 3 },
  detailLabel: { color: colors.muted2, fontSize: 9, letterSpacing: 0.4 },
  detailValue: { color: colors.white, fontSize: 13, fontWeight: font.semi },
  detailHint: { color: colors.muted2, fontSize: 10, lineHeight: 15 },
});
