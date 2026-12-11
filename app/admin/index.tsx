import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Activity, ArrowUpRight, BadgeCheck, BarChart3, CheckCircle2, CircleDollarSign, Download,
  LifeBuoy, PauseCircle, PlayCircle, QrCode as QrIcon, ReceiptText, Search, ShieldCheck,
  Store, Users, Wallet, XCircle,
} from 'lucide-react-native';
import { DashboardShell } from '@/components/DashboardShell';
import { RequireAdmin } from '@/components/Gates';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/Section';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { BarChart, MethodBreakdown } from '@/components/Charts';
import { TransactionRow } from '@/components/TransactionList';
import { colors, font, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { formatDate, formatDateTime, formatKES, formatNumber } from '@/lib/format';
import { exportTransactionsExcel, exportTransactionsPdf } from '@/lib/exports';
import { METHOD_LABELS, Mode, PLANS, STATUS_LABELS, Transaction, TxStatus, Vendor, VendorPlan } from '@/lib/types';
import { computeStats } from '@/lib/stats';

type Tab = 'overview' | 'vendors' | 'qrs' | 'payments' | 'subscriptions' | 'support';

const TABS: { key: Tab; label: string; icon: typeof Users }[] = [
  { key: 'overview', label: 'Overview', icon: BarChart3 },
  { key: 'vendors', label: 'Vendors', icon: Store },
  { key: 'qrs', label: 'QR Codes', icon: QrIcon },
  { key: 'payments', label: 'Payment Records', icon: ReceiptText },
  { key: 'subscriptions', label: 'Subscriptions', icon: CircleDollarSign },
  { key: 'support', label: 'Support', icon: LifeBuoy },
];

const PLAN_PRICE: Record<VendorPlan, number> = { Starter: 0, Growth: 1500, Business: 4500 };

export default function AdminScreen() {
  return (
    <RequireAdmin>
      <DashboardShell>
        <AdminContent />
      </DashboardShell>
    </RequireAdmin>
  );
}

function AdminContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const {
    vendors, qrCodes, transactions, tickets, destinations, session,
    setVendorStatus, setVendorPlan, resolveTicket, updateQrCode, updateTransactionStatus,
  } = useApp();

  const [tab, setTab] = useState<Tab>((params.tab as Tab) || 'overview');
  const [env, setEnv] = useState<Mode>('real');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TxStatus>('all');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  useEffect(() => {
    if (params.tab && TABS.some((t) => t.key === params.tab)) setTab(params.tab as Tab);
  }, [params.tab]);

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const envVendors = vendors.filter((v) => v.mode === env);
  const envTx = transactions.filter((t) => t.mode === env);
  const envQrs = qrCodes.filter((q) => q.mode === env);
  const envTickets = tickets.filter((t) => t.mode === env);
  const envStats = computeStats(envTx);
  const realVendors = vendors.filter((v) => v.mode === 'real');
  const demoVendors = vendors.filter((v) => v.mode === 'demo');
  const realTx = transactions.filter((t) => t.mode === 'real');
  const realVolume = realTx.reduce((s, t) => s + t.amount, 0);
  const demoVolume = transactions.filter((t) => t.mode === 'demo').reduce((s, t) => s + t.amount, 0);
  const mrr = realVendors.filter((v) => v.status === 'active').reduce((s, v) => s + PLAN_PRICE[v.plan], 0);

  const filteredVendors = envVendors.filter((v) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [v.businessName, v.fullName, v.email, v.county, v.category].some((x) => x.toLowerCase().includes(q));
  });

  const filteredTx = envTx
    .filter((t) => statusFilter === 'all' || t.status === statusFilter)
    .filter((t) => {
      if (!search) return true;
      const q = search.toLowerCase();
      const vendor = vendors.find((v) => v.id === t.vendorId);
      return [t.code, t.customerRef, t.description, vendor?.businessName ?? ''].some((x) => x.toLowerCase().includes(q));
    })
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const filteredQrs = envQrs.filter((q) => {
    if (!search) return true;
    const q2 = search.toLowerCase();
    const vendor = vendors.find((v) => v.id === q.vendorId);
    return [q.merchantRef, q.label, vendor?.businessName ?? ''].some((x) => x.toLowerCase().includes(q2));
  });

  const topVendors = useMemo(() => {
    return envVendors
      .map((v) => {
        const txs = envTx.filter((t) => t.vendorId === v.id);
        return { vendor: v, volume: txs.reduce((s, t) => s + t.amount, 0), count: txs.length, qrs: envQrs.filter((q) => q.vendorId === v.id).length };
      })
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 5);
  }, [envVendors, envTx, envQrs]);

  const exportAdmin = async () => {
    const vendor = { businessName: 'TECHLABS Platform', location: 'All vendors', county: env, email: 'admin@techlabs.co.ke' } as Vendor;
    await exportTransactionsPdf(filteredTx, vendor, `${env} platform`);
    notify('Platform payment report downloaded.');
  };

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title="Admin Console"
        subtitle="Manage vendors, QR codes, records, subscriptions and support across isolated real and demo environments."
        right={<Badge label="ADMINISTRATOR" tone="blue" dot />}
      />

      {toast ? <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View> : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.tabs}>
          {TABS.map((t) => (
            <Pressable key={t.key} style={[styles.tabBtn, tab === t.key && styles.tabActive]} onPress={() => setTab(t.key)}>
              <t.icon color={tab === t.key ? colors.navy : colors.muted} size={15} />
              <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.envBar}>
        <Text style={styles.envLabel}>Environment</Text>
        <View style={styles.envSwitch}>
          <Pressable style={[styles.envBtn, env === 'real' && styles.envBtnActive]} onPress={() => { setEnv('real'); setSearch(''); }}>
            <Text style={[styles.envBtnText, env === 'real' && styles.envBtnTextActive]}>Real vendors</Text>
            <Badge label={`${realVendors.length}`} tone={env === 'real' ? 'neon' : 'muted'} />
          </Pressable>
          <Pressable style={[styles.envBtn, env === 'demo' && styles.envBtnDemo]} onPress={() => { setEnv('demo'); setSearch(''); }}>
            <Text style={[styles.envBtnText, env === 'demo' && { color: '#231A03', fontWeight: font.bold }]}>Demo vendors</Text>
            <View style={[styles.countPill, env === 'demo' && { backgroundColor: 'rgba(35,26,3,0.2)' }]}><Text style={[styles.countText, env === 'demo' && { color: '#231A03' }]}>{demoVendors.length}</Text></View>
          </Pressable>
        </View>
        <Text style={styles.envHint}>Real and demo records are never mixed.</Text>
      </View>

      {tab === 'overview' ? (
        <>
          <View style={styles.statsRow}>
            <StatCard label="Real vendors" value={`${realVendors.length}`} sub={`${realVendors.filter((v) => v.status === 'active').length} active`} icon={<Store color={colors.neon} size={16} />} />
            <StatCard label="Demo vendors" value={`${demoVendors.length}`} sub="sandbox accounts" icon={<Activity color={colors.warning} size={16} />} accent={colors.warning} />
            <StatCard label="Real recorded volume" value={formatKES(realVolume)} sub={`${realTx.length} records`} icon={<Wallet color={colors.blue} size={16} />} accent={colors.blue} />
            <StatCard label="Est. monthly subscriptions" value={formatKES(mrr)} sub="active real vendors" icon={<CircleDollarSign color={colors.neon} size={16} />} />
          </View>

          <View style={[styles.twoCol, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={{ flex: 1.5, gap: 16 }}>
              <View style={styles.cardHead}>
                <View>
                  <Text style={styles.cardTitle}>Top merchants by volume</Text>
                  <Text style={styles.cardSub}>{env === 'demo' ? 'Demo' : 'Real'} environment · merchant-entered records</Text>
                </View>
                <Badge label={env === 'demo' ? 'DEMO' : 'REAL'} tone={env === 'demo' ? 'demo' : 'neon'} />
              </View>
              {topVendors.length === 0 ? (
                <EmptyState icon={<Store color={colors.neon} size={20} />} title="No vendors in this environment" />
              ) : (
                topVendors.map((t, i) => (
                  <View key={t.vendor.id} style={styles.topRow}>
                    <Text style={styles.rank}>{i + 1}</Text>
                    <Text style={styles.topLogo}>{t.vendor.logo}</Text>
                    <View style={{ flex: 1, minWidth: 120 }}>
                      <Text style={styles.topName} numberOfLines={1}>{t.vendor.businessName}</Text>
                      <Text style={styles.topMeta}>{t.vendor.county} · {t.qrs} QR codes · {t.count} records</Text>
                    </View>
                    <Text style={styles.topVolume}>{formatKES(t.volume)}</Text>
                  </View>
                ))
              )}
            </Card>

            <Card style={{ flex: 1, gap: 16 }}>
              <Text style={styles.cardTitle}>{env === 'demo' ? 'Demo' : 'Real'} payment methods</Text>
              <MethodBreakdown
                data={[
                  { label: 'Till', amount: envStats.byMethod.till.amount, count: envStats.byMethod.till.count, color: colors.neon },
                  { label: 'PayBill', amount: envStats.byMethod.paybill.amount, count: envStats.byMethod.paybill.count, color: colors.blue },
                  { label: 'Pochi', amount: envStats.byMethod.pochi.amount, count: envStats.byMethod.pochi.count, color: colors.warning },
                ]}
              />
              <View style={styles.divider} />
              <Text style={styles.cardTitle}>Weekly records</Text>
              <BarChart data={envStats.last7} height={90} />
            </Card>
          </View>

          <View style={[styles.twoCol, { flexDirection: desktop ? 'row' : 'column' }]}>
            <Card style={{ flex: 1, gap: 12 }}>
              <Text style={styles.cardTitle}>Environment health</Text>
              {[
                { label: 'Active vendors', value: `${envVendors.filter((v) => v.status === 'active').length}/${envVendors.length}`, tone: 'neon' as const },
                { label: 'Active QR codes', value: `${envQrs.filter((q) => q.status === 'active').length}/${envQrs.length}`, tone: 'blue' as const },
                { label: 'Open support tickets', value: `${envTickets.filter((t) => t.status === 'open').length}`, tone: 'warning' as const },
                { label: 'Awaiting merchant verification', value: `${envTx.filter((t) => t.status === 'awaiting').length}`, tone: 'warning' as const },
              ].map((s) => (
                <View key={s.label} style={styles.healthRow}>
                  <Text style={styles.healthLabel}>{s.label}</Text>
                  <Badge label={s.value} tone={s.tone} />
                </View>
              ))}
            </Card>
            <Card style={{ flex: 1, gap: 10 }}>
              <Text style={styles.cardTitle}>Platform safeguards</Text>
              {[
                'No Safaricom Daraja API integration or M-Pesa credentials.',
                'TechLabs never holds customer funds or operates a wallet.',
                'Demo records and receipts are always watermarked DEMO.',
                'Merchant verification is never labelled as Safaricom verification.',
                'Customer PINs are never requested anywhere on the platform.',
              ].map((s) => (
                <View key={s} style={styles.safeRow}><ShieldCheck color={colors.neon} size={14} /><Text style={styles.safeText}>{s}</Text></View>
              ))}
            </Card>
          </View>

          <Card style={{ gap: 12 }}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Latest records · {env} environment</Text>
              <Button label="View all" size="sm" variant="secondary" onPress={() => setTab('payments')} />
            </View>
            {envTx.slice(0, 4).map((t) => (
              <TransactionRow key={t.id} tx={t} showVendor={vendors.find((v) => v.id === t.vendorId)?.businessName} onPress={() => setTab('payments')} />
            ))}
          </Card>
        </>
      ) : null}

      {tab === 'vendors' ? (
        <Card style={{ gap: spacing.lg }}>
          <View style={[styles.filterRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            <View style={styles.searchWrap}><Search color={colors.muted2} size={16} /><Input value={search} onChangeText={setSearch} placeholder="Search vendor name, email, county…" containerStyle={{ flex: 1 }} /></View>
            <Text style={styles.resultText}>{filteredVendors.length} {env} vendor(s)</Text>
          </View>

          {filteredVendors.length === 0 ? (
            <EmptyState icon={<Store color={colors.neon} size={22} />} title="No vendors found" message={`No ${env} vendors match your search.`} />
          ) : (
            <View style={{ gap: 10 }}>
              {filteredVendors.map((v) => {
                const vTx = transactions.filter((t) => t.vendorId === v.id);
                return (
                  <View key={v.id} style={styles.vendorRow}>
                    <View style={styles.vLogo}><Text style={{ fontSize: 20 }}>{v.logo}</Text></View>
                    <View style={{ flex: 1, minWidth: 170, gap: 3 }}>
                      <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Text style={styles.vName}>{v.businessName}</Text>
                        <Badge label={v.mode === 'demo' ? 'DEMO' : 'REAL'} tone={v.mode === 'demo' ? 'demo' : 'muted'} />
                        <Badge label={v.status} tone={v.status === 'active' ? 'neon' : 'danger'} dot />
                      </View>
                      <Text style={styles.vMeta}>{v.fullName} · {v.email} · {v.category}, {v.county}</Text>
                      <Text style={styles.vMeta}>{vTx.length} records · {vTx.reduce((s, t) => s + t.amount, 0).toLocaleString('en-KE')} KES volume · joined {formatDate(v.createdAt)}</Text>
                    </View>
                    <View style={styles.vPlan}>
                      <Text style={styles.vPlanLabel}>Plan</Text>
                      <Text style={styles.vPlanValue}>{v.plan}</Text>
                    </View>
                    <View style={styles.vActions}>
                      <Button label="Manage" size="sm" variant="secondary" onPress={() => setSelectedVendor(v)} />
                      {v.status === 'active' ? (
                        <Button label="Suspend" size="sm" variant="danger" icon={<PauseCircle color={colors.danger} size={13} />} onPress={() => { setVendorStatus(v.id, 'suspended'); notify(`${v.businessName} suspended.`); }} />
                      ) : (
                        <Button label="Reactivate" size="sm" icon={<PlayCircle color={colors.navy} size={13} />} onPress={() => { setVendorStatus(v.id, 'active'); notify(`${v.businessName} reactivated.`); }} />
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </Card>
      ) : null}

      {tab === 'qrs' ? (
        <Card style={{ gap: spacing.lg }}>
          <View style={styles.searchWrap}><Search color={colors.muted2} size={16} /><Input value={search} onChangeText={setSearch} placeholder="Search merchant ref, label or vendor…" containerStyle={{ flex: 1 }} /></View>
          {filteredQrs.length === 0 ? (
            <EmptyState icon={<QrIcon color={colors.neon} size={22} />} title="No QR codes in this environment" />
          ) : (
            <View style={{ gap: 10 }}>
              {filteredQrs.map((q) => {
                const vendor = vendors.find((v) => v.id === q.vendorId);
                return (
                  <View key={q.id} style={styles.qrRow}>
                    <View style={styles.qrIcon}><QrIcon color={colors.neon} size={18} /></View>
                    <View style={{ flex: 1, minWidth: 160, gap: 2 }}>
                      <Text style={styles.vName}>{q.label}</Text>
                      <Text style={styles.vMeta}>{vendor?.businessName ?? 'Unknown vendor'} · {q.merchantRef} · {formatDate(q.createdAt)}</Text>
                    </View>
                    <Badge label={q.type === 'general' ? 'General' : METHOD_LABELS[q.type as keyof typeof METHOD_LABELS]} tone="muted" />
                    <Badge label={q.status} tone={q.status === 'active' ? 'neon' : 'muted'} dot />
                    <Button
                      label={q.status === 'active' ? 'Deactivate' : 'Activate'}
                      size="sm"
                      variant={q.status === 'active' ? 'danger' : 'secondary'}
                      onPress={() => { updateQrCode(q.id, { status: q.status === 'active' ? 'inactive' : 'active' }); notify('QR status updated.'); }}
                    />
                  </View>
                );
              })}
            </View>
          )}
        </Card>
      ) : null}

      {tab === 'payments' ? (
        <Card style={{ gap: spacing.lg }}>
          <View style={[styles.filterRow, { flexDirection: desktop ? 'row' : 'column' }]}>
            <View style={styles.searchWrap}><Search color={colors.muted2} size={16} /><Input value={search} onChangeText={setSearch} placeholder="Search code, reference, vendor…" containerStyle={{ flex: 1 }} /></View>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              <Pressable style={[styles.filterChip, statusFilter === 'all' && styles.filterChipActive]} onPress={() => setStatusFilter('all')}><Text style={[styles.filterChipText, statusFilter === 'all' && styles.filterChipTextActive]}>All</Text></Pressable>
              {(Object.keys(STATUS_LABELS) as TxStatus[]).map((s) => (
                <Pressable key={s} style={[styles.filterChip, statusFilter === s && styles.filterChipActive]} onPress={() => setStatusFilter(s)}>
                  <Text style={[styles.filterChipText, statusFilter === s && styles.filterChipTextActive]}>{STATUS_LABELS[s]}</Text>
                </Pressable>
              ))}
              <Button label="PDF" size="sm" variant="secondary" icon={<Download color={colors.neon} size={13} />} onPress={exportAdmin} />
            </View>
          </View>
          <Text style={styles.resultText}>{filteredTx.length} {env} record(s) · {formatKES(filteredTx.reduce((s, t) => s + t.amount, 0))}</Text>
          {filteredTx.length === 0 ? (
            <EmptyState icon={<ReceiptText color={colors.neon} size={22} />} title="No payment records match" />
          ) : (
            filteredTx.map((t) => (
              <TransactionRow
                key={t.id}
                tx={t}
                showVendor={vendors.find((v) => v.id === t.vendorId)?.businessName}
                onPress={() => {
                  const next = t.status === 'verified' ? 'awaiting' : 'verified';
                  updateTransactionStatus(t.id, next);
                  notify(`Record ${t.code} set to ${STATUS_LABELS[next]}.`);
                }}
              />
            ))
          )}
          <Text style={styles.hintText}>Tap a record to toggle merchant verification (demo console convenience).</Text>
        </Card>
      ) : null}

      {tab === 'subscriptions' ? (
        <View style={{ gap: spacing.lg }}>
          <View style={styles.statsRow}>
            {PLANS.map((p) => {
              const count = realVendors.filter((v) => v.plan === p.name).length;
              return (
                <View key={p.name} style={styles.planStat}>
                  <Text style={styles.planStatName}>{p.name}</Text>
                  <Text style={styles.planStatCount}>{count}</Text>
                  <Text style={styles.planStatMeta}>{p.price} · {formatKES(count * PLAN_PRICE[p.name])}/mo</Text>
                </View>
              );
            })}
            <View style={[styles.planStat, { borderColor: colors.neonBorder }]}>
              <Text style={styles.planStatName}>Monthly recurring</Text>
              <Text style={[styles.planStatCount, { color: colors.neon }]}>{formatKES(mrr)}</Text>
              <Text style={styles.planStatMeta}>from active real vendors</Text>
            </View>
          </View>
          <Card style={{ gap: 12 }}>
            <Text style={styles.cardTitle}>Manage subscriptions</Text>
            {realVendors.map((v) => (
              <View key={v.id} style={styles.subRow}>
                <Text style={styles.vLogoSmall}>{v.logo}</Text>
                <View style={{ flex: 1, minWidth: 140 }}>
                  <Text style={styles.vName}>{v.businessName}</Text>
                  <Text style={styles.vMeta}>{v.email} · {v.status}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {PLANS.map((p) => (
                    <Pressable
                      key={p.name}
                      style={[styles.filterChip, v.plan === p.name && styles.filterChipActive]}
                      onPress={() => { setVendorPlan(v.id, p.name); notify(`${v.businessName} moved to ${p.name}.`); }}
                    >
                      <Text style={[styles.filterChipText, v.plan === p.name && styles.filterChipTextActive]}>{p.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </Card>
          <Card style={styles.noticeCard}>
            <ShieldCheck color={colors.blue} size={18} />
            <Text style={styles.noticeText}>Subscription billing is managed outside this platform. This console records plan assignments and estimated recurring value only. No payment gateway is integrated.</Text>
          </Card>
        </View>
      ) : null}

      {tab === 'support' ? (
        <Card style={{ gap: spacing.lg }}>
          <View style={styles.cardHead}>
            <View><Text style={styles.cardTitle}>Support tickets · {env}</Text><Text style={styles.cardSub}>{envTickets.filter((t) => t.status === 'open').length} open</Text></View>
            <Badge label="CUSTOMER SUPPORT" tone="blue" />
          </View>
          {envTickets.length === 0 ? (
            <EmptyState icon={<LifeBuoy color={colors.neon} size={22} />} title="No support tickets in this environment" />
          ) : (
            <View style={{ gap: 10 }}>
              {envTickets.map((t) => (
                <View key={t.id} style={styles.ticketRow}>
                  <View style={styles.ticketTop}>
                    <View style={{ flex: 1, gap: 2, minWidth: 160 }}>
                      <Text style={styles.vName}>{t.subject}</Text>
                      <Text style={styles.vMeta}>{t.name} · {t.email} · {formatDateTime(t.createdAt)}</Text>
                    </View>
                    <Badge label={t.status === 'open' ? 'Open' : 'Resolved'} tone={t.status === 'open' ? 'warning' : 'neon'} dot />
                    <Button label={t.status === 'open' ? 'Mark resolved' : 'Reopen'} size="sm" variant="secondary" onPress={() => { resolveTicket(t.id); notify('Ticket updated.'); }} />
                  </View>
                  <Text style={styles.ticketMessage}>{t.message}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      ) : null}

      {selectedVendor ? (
        <Card style={styles.vendorDetail}>
          <View style={styles.cardHead}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <View style={styles.vLogo}><Text style={{ fontSize: 22 }}>{selectedVendor.logo}</Text></View>
              <View>
                <Text style={styles.cardTitle}>{selectedVendor.businessName}</Text>
                <Text style={styles.cardSub}>{selectedVendor.fullName} · {selectedVendor.email}</Text>
              </View>
            </View>
            <Button label="Close" size="sm" variant="ghost" onPress={() => setSelectedVendor(null)} />
          </View>
          <View style={styles.detailGrid}>
            {[
              ['Mode', selectedVendor.mode],
              ['Status', selectedVendor.status],
              ['Plan', selectedVendor.plan],
              ['County', selectedVendor.county],
              ['Category', selectedVendor.category],
              ['Location', selectedVendor.location],
              ['Phone', selectedVendor.phone],
              ['Destinations', `${destinations.filter((d) => d.vendorId === selectedVendor.id).length}`],
              ['QR codes', `${qrCodes.filter((q) => q.vendorId === selectedVendor.id).length}`],
              ['Records', `${transactions.filter((t) => t.vendorId === selectedVendor.id).length}`],
            ].map(([l, v]) => (
              <View key={l} style={styles.detailCell}><Text style={styles.detailLabel}>{l}</Text><Text style={styles.detailValue}>{v}</Text></View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Button
              label={selectedVendor.status === 'active' ? 'Suspend account' : 'Reactivate account'}
              size="sm"
              variant={selectedVendor.status === 'active' ? 'danger' : 'primary'}
              onPress={() => {
                const next = selectedVendor.status === 'active' ? 'suspended' : 'active';
                setVendorStatus(selectedVendor.id, next);
                setSelectedVendor({ ...selectedVendor, status: next });
                notify('Vendor status updated.');
              }}
            />
            <Button label="Export vendor records" size="sm" variant="secondary" onPress={() => {
              const vTx = transactions.filter((t) => t.vendorId === selectedVendor.id);
              exportTransactionsExcel(vTx, selectedVendor, env);
              notify('Vendor records exported.');
            }} />
          </View>
        </Card>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md },
  toastText: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  tabs: { flexDirection: 'row', gap: 6 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  tabText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  tabTextActive: { color: colors.navy, fontWeight: font.bold },
  envBar: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  envLabel: { color: colors.muted2, fontSize: 10, fontWeight: font.bold, letterSpacing: 1 },
  envSwitch: { flexDirection: 'row', gap: 6, backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, padding: 4 },
  envBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill },
  envBtnActive: { backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder },
  envBtnDemo: { backgroundColor: colors.warning },
  envBtnText: { color: colors.muted, fontSize: 11, fontWeight: font.semi },
  envBtnTextActive: { color: colors.neon, fontWeight: font.bold },
  countPill: { backgroundColor: 'rgba(143,169,192,0.15)', borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 1 },
  countText: { color: colors.muted, fontSize: 9, fontWeight: font.bold },
  envHint: { color: colors.muted2, fontSize: 10 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  twoCol: { gap: spacing.lg, alignItems: 'stretch' },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  cardTitle: { color: colors.white, fontSize: 15, fontWeight: font.bold },
  cardSub: { color: colors.muted2, fontSize: 10, marginTop: 2 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  rank: { color: colors.muted2, fontSize: 11, fontWeight: font.bold, width: 16 },
  topLogo: { fontSize: 20 },
  topName: { color: colors.white, fontSize: 12, fontWeight: font.semi },
  topMeta: { color: colors.muted2, fontSize: 9.5, marginTop: 2 },
  topVolume: { color: colors.neon, fontSize: 12, fontWeight: font.bold },
  divider: { height: 1, backgroundColor: colors.borderSoft },
  healthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  healthLabel: { color: colors.muted, fontSize: 11.5 },
  safeRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  safeText: { color: colors.muted, fontSize: 10.5, lineHeight: 16, flex: 1 },
  filterRow: { gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  searchWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 240 },
  resultText: { color: colors.muted2, fontSize: 11 },
  vendorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.md, flexWrap: 'wrap' },
  vLogo: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  vLogoSmall: { fontSize: 24 },
  vName: { color: colors.white, fontSize: 13, fontWeight: font.bold },
  vMeta: { color: colors.muted2, fontSize: 9.5, lineHeight: 14 },
  vPlan: { alignItems: 'flex-end', minWidth: 50 },
  vPlanLabel: { color: colors.muted2, fontSize: 8.5 },
  vPlanValue: { color: colors.neon, fontSize: 11, fontWeight: font.bold },
  vActions: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  qrRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.md, flexWrap: 'wrap' },
  qrIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  filterChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt },
  filterChipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  filterChipText: { color: colors.muted, fontSize: 10, fontWeight: font.semi },
  filterChipTextActive: { color: colors.navy, fontWeight: font.bold },
  hintText: { color: colors.muted2, fontSize: 9.5 },
  planStat: { flex: 1, minWidth: 170, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.lg, padding: spacing.lg, gap: 3 },
  planStatName: { color: colors.muted, fontSize: 10.5, fontWeight: font.semi },
  planStatCount: { color: colors.white, fontSize: 22, fontWeight: font.black },
  planStatMeta: { color: colors.muted2, fontSize: 9.5 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, flexWrap: 'wrap' },
  noticeCard: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: colors.blueSoft, borderColor: 'rgba(77,163,255,0.3)' },
  noticeText: { color: colors.blue, fontSize: 11, lineHeight: 17, flex: 1 },
  ticketRow: { backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.md, gap: 8 },
  ticketTop: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  ticketMessage: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  vendorDetail: { gap: 14, borderColor: colors.blue },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  detailCell: { flex: 1, minWidth: 130, backgroundColor: colors.navy2, borderRadius: radius.sm, padding: 10, gap: 2 },
  detailLabel: { color: colors.muted2, fontSize: 8.5 },
  detailValue: { color: colors.white, fontSize: 11.5, fontWeight: font.semi },
});
