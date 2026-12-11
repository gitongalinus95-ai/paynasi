import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Building2, Check, CreditCard, Edit3, Landmark, MapPin, Phone, Plus, ShieldCheck,
  Smartphone, Store, Trash2, UserRound, Wallet,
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
import { colors, font, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, COUNTIES, PaymentMethod, PLANS, VendorPlan } from '@/lib/types';

const LOGOS = ['🏪', '🍲', '🔧', '🧺', '💇🏾‍♀️', '🏗️', '🚕', '💊', '👗', '📱', '🌾', '🎓', '🛠️', '🎉', '🏨', '🚗'];
const METHOD_ICON: Record<PaymentMethod, typeof Smartphone> = { till: Store, paybill: Landmark, pochi: Smartphone };

type DestForm = { id?: string; type: PaymentMethod; number: string; accountRef: string; description: string };

const emptyDest: DestForm = { type: 'till', number: '', accountRef: '', description: '' };

export default function ProfileScreen() {
  return (
    <RequireVendor>
      {() => (
        <DashboardShell>
          <ProfileContent />
        </DashboardShell>
      )}
    </RequireVendor>
  );
}

function ProfileContent() {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const router = useRouter();
  const {
    currentVendor, activeMode, destinations, qrCodes, updateProfile, addDestination,
    updateDestination, removeDestination, setVendorPlan, transactions,
  } = useApp();
  const vendor = currentVendor!;
  const dests = destinations.filter((d) => d.vendorId === vendor.id && d.mode === activeMode);
  const qrs = qrCodes.filter((q) => q.vendorId === vendor.id && q.mode === activeMode);
  const txCount = transactions.filter((t) => t.vendorId === vendor.id && t.mode === activeMode).length;

  const [form, setForm] = useState({
    fullName: vendor.fullName,
    businessName: vendor.businessName,
    phone: vendor.phone,
    location: vendor.location,
    county: vendor.county,
    category: vendor.category,
    logo: vendor.logo,
  });
  const [toast, setToast] = useState('');
  const [destModal, setDestModal] = useState<DestForm | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [countyOpen, setCountyOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [planModal, setPlanModal] = useState(false);

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const saveProfile = () => {
    if (!form.businessName.trim() || !form.fullName.trim()) return notify('Full name and business name are required.');
    updateProfile({
      fullName: form.fullName.trim(),
      businessName: form.businessName.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      county: form.county,
      category: form.category,
      logo: form.logo,
    });
    notify('Business profile updated.');
  };

  const saveDest = () => {
    if (!destModal) return;
    if (!destModal.number.trim()) return notify('Enter the destination number.');
    if (destModal.type === 'paybill' && !destModal.accountRef.trim()) return notify('PayBill requires an account reference.');
    if (destModal.id) {
      updateDestination(destModal.id, {
        type: destModal.type,
        number: destModal.number.trim(),
        accountRef: destModal.accountRef.trim() || undefined,
        description: destModal.description.trim(),
      });
      notify('Payment destination updated.');
    } else {
      addDestination({
        type: destModal.type,
        businessName: vendor.businessName,
        number: destModal.number,
        accountRef: destModal.accountRef,
        description: destModal.description,
      });
      notify('Payment destination added.');
    }
    setDestModal(null);
  };

  return (
    <View style={{ gap: spacing.xl }}>
      <PageHeader
        title="Business Profile"
        subtitle="Keep your business information and M-Pesa payment destinations accurate."
        right={<Badge label={activeMode === 'demo' ? 'DEMO MERCHANT' : 'REAL MERCHANT'} tone={activeMode === 'demo' ? 'demo' : 'neon'} dot />}
      />

      {toast ? <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View> : null}

      <View style={[styles.row, { flexDirection: desktop ? 'row' : 'column' }]}>
        <Card style={styles.identityCard}>
          <View style={styles.avatar}>
            <Text style={{ fontSize: 38 }}>{vendor.logo}</Text>
          </View>
          <Text style={styles.bizName}>{vendor.businessName}</Text>
          <Text style={styles.bizMeta}>{vendor.category} · {vendor.county}</Text>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Badge label={vendor.plan} tone="blue" />
            <Badge label={vendor.status === 'active' ? 'Active' : 'Suspended'} tone={vendor.status === 'active' ? 'neon' : 'danger'} dot />
          </View>
          <View style={styles.identityStats}>
            <View style={styles.idStat}><Text style={styles.idStatValue}>{dests.length}</Text><Text style={styles.idStatLabel}>Destinations</Text></View>
            <View style={styles.idStat}><Text style={styles.idStatValue}>{qrs.length}</Text><Text style={styles.idStatLabel}>QR codes</Text></View>
            <View style={styles.idStat}><Text style={styles.idStatValue}>{txCount}</Text><Text style={styles.idStatLabel}>Records</Text></View>
          </View>
          <View style={styles.idInfo}>
            <View style={styles.idInfoRow}><UserRound color={colors.muted2} size={13} /><Text style={styles.idInfoText}>{vendor.fullName}</Text></View>
            <View style={styles.idInfoRow}><Phone color={colors.muted2} size={13} /><Text style={styles.idInfoText}>{vendor.phone}</Text></View>
            <View style={styles.idInfoRow}><MapPin color={colors.muted2} size={13} /><Text style={styles.idInfoText}>{vendor.location}</Text></View>
            <View style={styles.idInfoRow}><Building2 color={colors.muted2} size={13} /><Text style={styles.idInfoText}>{vendor.email}</Text></View>
          </View>
          <Button label="Manage subscription" variant="secondary" fullWidth icon={<CreditCard color={colors.neon} size={15} />} onPress={() => setPlanModal(true)} />
        </Card>

        <Card style={{ flex: 1.2, gap: 14 }}>
          <View style={styles.headRow}>
            <View style={styles.iconBox}><Building2 color={colors.neon} size={18} /></View>
            <View><Text style={styles.title}>Business information</Text><Text style={styles.sub}>This appears on your customer payment page and QR posters.</Text></View>
          </View>
          <View style={styles.grid2}>
            <Input label="Full name" value={form.fullName} onChangeText={(t) => setForm({ ...form, fullName: t })} containerStyle={styles.half} />
            <Input label="Business name" value={form.businessName} onChangeText={(t) => setForm({ ...form, businessName: t })} containerStyle={styles.half} />
            <Input label="Phone number" value={form.phone} onChangeText={(t) => setForm({ ...form, phone: t })} containerStyle={styles.half} />
            <Input label="Email (sign-in)" value={vendor.email} editable={false} containerStyle={styles.half} hint="Contact support to change your sign-in email." />
            <Input label="Business location" value={form.location} onChangeText={(t) => setForm({ ...form, location: t })} containerStyle={styles.half} />
            <View style={styles.half}>
              <Text style={styles.fieldLabel}>County</Text>
              <Pressable style={styles.select} onPress={() => setCountyOpen((v) => !v)}>
                <Text style={styles.selectText}>{form.county}</Text><Text style={styles.chev}>▾</Text>
              </Pressable>
              {countyOpen ? (
                <View style={styles.dropdown}>
                  {COUNTIES.slice(0, 12).map((c) => (
                    <Pressable key={c} style={styles.dropdownItem} onPress={() => { setForm({ ...form, county: c }); setCountyOpen(false); }}>
                      <Text style={styles.dropdownText}>{c}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
            <View style={styles.half}>
              <Text style={styles.fieldLabel}>Business category</Text>
              <Pressable style={styles.select} onPress={() => setCatOpen((v) => !v)}>
                <Text style={styles.selectText}>{form.category}</Text><Text style={styles.chev}>▾</Text>
              </Pressable>
              {catOpen ? (
                <View style={styles.dropdown}>
                  {CATEGORIES.map((c) => (
                    <Pressable key={c} style={styles.dropdownItem} onPress={() => { setForm({ ...form, category: c }); setCatOpen(false); }}>
                      <Text style={styles.dropdownText}>{c}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Business logo</Text>
            <View style={styles.logoGrid}>
              {LOGOS.map((l) => (
                <Pressable key={l} style={[styles.logoBtn, form.logo === l && styles.logoBtnActive]} onPress={() => setForm({ ...form, logo: l })}>
                  <Text style={{ fontSize: 19 }}>{l}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Button label="Save changes" icon={<Check color={colors.navy} size={15} />} onPress={saveProfile} />
            <Button label="Reset" variant="ghost" onPress={() => setForm({ fullName: vendor.fullName, businessName: vendor.businessName, phone: vendor.phone, location: vendor.location, county: vendor.county, category: vendor.category, logo: vendor.logo })} />
          </View>
        </Card>
      </View>

      <Card style={{ gap: spacing.lg }}>
        <View style={styles.headRowBetween}>
          <View style={styles.headRow}>
            <View style={styles.iconBox}><Wallet color={colors.neon} size={18} /></View>
            <View><Text style={styles.title}>Payment destinations</Text><Text style={styles.sub}>Your Till, PayBill and Pochi numbers. Customers pay directly into these.</Text></View>
          </View>
          <Button label="Add destination" size="sm" icon={<Plus color={colors.navy} size={14} />} onPress={() => setDestModal({ ...emptyDest })} />
        </View>

        {dests.length === 0 ? (
          <EmptyState
            icon={<Wallet color={colors.neon} size={22} />}
            title="No payment destinations yet"
            message="Add your first real M-Pesa Till number, PayBill or Pochi la Biashara number to generate QR codes."
            action={<Button label="Add payment destination" size="sm" onPress={() => setDestModal({ ...emptyDest })} />}
          />
        ) : (
          <View style={styles.destGrid}>
            {dests.map((d) => {
              const Icon = METHOD_ICON[d.type];
              return (
                <View key={d.id} style={styles.destCard}>
                  <View style={styles.destTop}>
                    <View style={styles.destIcon}><Icon color={colors.neon} size={18} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.destType}>{d.type === 'till' ? 'M-Pesa Till Number' : d.type === 'paybill' ? 'M-Pesa PayBill' : 'Pochi la Biashara'}</Text>
                      <Text style={styles.destNumber}>{d.number}{d.type === 'paybill' ? ` · Acc ${d.accountRef ?? '—'}` : ''}</Text>
                    </View>
                  </View>
                  <Text style={styles.destDesc}>{d.description || 'No description'}</Text>
                  <View style={styles.destActions}>
                    <Button label="Edit" size="sm" variant="ghost" icon={<Edit3 color={colors.muted} size={13} />} onPress={() => setDestModal({ id: d.id, type: d.type, number: d.number, accountRef: d.accountRef ?? '', description: d.description })} />
                    <Button label="Delete" size="sm" variant="ghost" icon={<Trash2 color={colors.danger} size={13} />} onPress={() => setDeleteId(d.id)} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <View style={styles.note}>
          <ShieldCheck color={colors.neon} size={16} />
          <Text style={styles.noteText}>
            Never enter a customer's M-Pesa PIN or your Safaricom credentials. We only store the destination numbers you provide.
          </Text>
        </View>
      </Card>

      <View style={[styles.row, { flexDirection: desktop ? 'row' : 'column' }]}>
        <Card style={{ flex: 1, gap: 12 }}>
          <Text style={styles.title}>Subscription</Text>
          <View style={styles.planRow}>
            <Text style={styles.planName}>{vendor.plan}</Text>
            <Badge label={vendor.plan === 'Starter' ? 'Free' : 'Active'} tone={vendor.plan === 'Starter' ? 'muted' : 'neon'} />
          </View>
          <Text style={styles.sub}>Your plan controls poster tools, exports and onboarding support. Payments for subscriptions are handled outside this platform.</Text>
          <Button label="Change plan" variant="secondary" size="sm" onPress={() => setPlanModal(true)} />
        </Card>
        <Card style={{ flex: 1, gap: 12 }}>
          <Text style={styles.title}>Account & data</Text>
          <View style={styles.dataRow}><Text style={styles.dataLabel}>Environment</Text><Badge label={activeMode === 'demo' ? 'Demo' : 'Real'} tone={activeMode === 'demo' ? 'demo' : 'neon'} /></View>
          <View style={styles.dataRow}><Text style={styles.dataLabel}>Merchant since</Text><Text style={styles.dataValue}>{new Date(vendor.createdAt).toLocaleDateString('en-KE', { month: 'short', year: 'numeric' })}</Text></View>
          <View style={styles.dataRow}><Text style={styles.dataLabel}>Account reference</Text><Text style={styles.dataValue}>{vendor.id.toUpperCase()}</Text></View>
          <Button label="Open support" variant="ghost" size="sm" onPress={() => router.push('/support')} />
        </Card>
      </View>

      <Modal
        visible={!!destModal}
        onClose={() => setDestModal(null)}
        title={destModal?.id ? 'Edit payment destination' : 'Add payment destination'}
        subtitle="Enter the exact M-Pesa number customers should pay."
        footer={<><Button label="Cancel" variant="ghost" onPress={() => setDestModal(null)} /><Button label={destModal?.id ? 'Save changes' : 'Add destination'} onPress={saveDest} /></>}
      >
        {destModal ? (
          <View style={{ gap: 14 }}>
            <View style={{ gap: 6 }}>
              <Text style={styles.fieldLabel}>Destination type</Text>
              <View style={styles.methodChips}>
                {(['till', 'paybill', 'pochi'] as PaymentMethod[]).map((m) => (
                  <Pressable key={m} style={[styles.methodChip, destModal.type === m && styles.methodChipActive]} onPress={() => setDestModal({ ...destModal, type: m, accountRef: '' })}>
                    <Text style={[styles.methodChipText, destModal.type === m && styles.methodChipTextActive]}>{m === 'till' ? 'Till' : m === 'paybill' ? 'PayBill' : 'Pochi'}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Input
              label={destModal.type === 'till' ? 'Till number' : destModal.type === 'paybill' ? 'PayBill number' : 'Pochi phone number'}
              required
              value={destModal.number}
              onChangeText={(t) => setDestModal({ ...destModal, number: t })}
              placeholder={destModal.type === 'pochi' ? '07XX XXX XXX' : 'e.g. 8845120'}
              keyboardType={destModal.type === 'pochi' ? 'phone-pad' : 'number-pad'}
            />
            {destModal.type === 'paybill' ? (
              <Input label="Account number / reference" required value={destModal.accountRef} onChangeText={(t) => setDestModal({ ...destModal, accountRef: t })} placeholder="e.g. SAV-INV" />
            ) : null}
            <Input label="Payment description" value={destModal.description} onChangeText={(t) => setDestModal({ ...destModal, description: t })} placeholder="e.g. Counter sales" />
            <View style={styles.note}>
              <ShieldCheck color={colors.neon} size={15} />
              <Text style={styles.noteText}>Double-check this number on your M-Pesa statement. Customers will pay directly to it.</Text>
            </View>
          </View>
        ) : null}
      </Modal>

      <Modal
        visible={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete this destination?"
        footer={<><Button label="Cancel" variant="secondary" onPress={() => setDeleteId(null)} /><Button label="Delete destination" variant="danger" onPress={() => { if (deleteId) { removeDestination(deleteId); notify('Destination deleted. Linked QR codes were removed.'); } setDeleteId(null); }} /></>}
      >
        <Text style={styles.sub}>
          Any QR codes linked to this destination will be removed too. This cannot be undone.
        </Text>
      </Modal>

      <Modal
        visible={planModal}
        onClose={() => setPlanModal(false)}
        title="Subscription plans"
        subtitle="Choose a plan. This demo switches the plan on your account instantly."
        wide
      >
        <View style={{ gap: spacing.md }}>
          {PLANS.map((p) => {
            const current = vendor.plan === p.name;
            return (
              <View key={p.name} style={[styles.planCard, current && { borderColor: colors.neonBorder }]}>
                <View style={styles.planHead}>
                  <View style={{ gap: 3 }}>
                    <Text style={styles.planName}>{p.name}</Text>
                    <Text style={styles.planPrice}>{p.price}</Text>
                  </View>
                  {current ? <Badge label="CURRENT PLAN" tone="neon" /> : <Button label={`Choose ${p.name}`} size="sm" variant="secondary" onPress={() => { setVendorPlan(vendor.id, p.name as VendorPlan); notify(`Plan changed to ${p.name}.`); setPlanModal(false); }} />}
                </View>
                <View style={{ gap: 5 }}>
                  {p.features.map((f) => (
                    <View key={f} style={styles.planFeature}><Check color={colors.neon} size={13} /><Text style={styles.planFeatureText}>{f}</Text></View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md },
  toastText: { color: colors.neon, fontSize: 12, fontWeight: font.semi },
  row: { gap: spacing.lg, alignItems: 'stretch' },
  identityCard: { flex: 0.8, minWidth: 280, alignItems: 'center', gap: 10 },
  avatar: {
    width: 82, height: 82, borderRadius: 26, backgroundColor: colors.neonSoft, borderWidth: 1,
    borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  bizName: { color: colors.white, fontSize: 20, fontWeight: font.black, textAlign: 'center' },
  bizMeta: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  identityStats: { flexDirection: 'row', gap: 8, width: '100%', marginVertical: 6 },
  idStat: { flex: 1, backgroundColor: colors.navy2, borderRadius: radius.md, padding: 10, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: colors.borderSoft },
  idStatValue: { color: colors.neon, fontSize: 17, fontWeight: font.black },
  idStatLabel: { color: colors.muted2, fontSize: 9 },
  idInfo: { width: '100%', gap: 7, marginVertical: 4 },
  idInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  idInfoText: { color: colors.muted, fontSize: 11, flexShrink: 1 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headRowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  iconBox: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.white, fontSize: 16, fontWeight: font.bold },
  sub: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 2 },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  half: { flex: 1, minWidth: 200 },
  fieldLabel: { color: colors.text, fontSize: 12, fontWeight: font.semi, marginBottom: 6 },
  select: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, minHeight: 46 },
  selectText: { color: colors.white, fontSize: 14 },
  chev: { color: colors.muted, fontSize: 13 },
  dropdown: { marginTop: 6, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden' },
  dropdownItem: { paddingHorizontal: spacing.md, paddingVertical: 10 },
  dropdownText: { color: colors.text, fontSize: 12 },
  logoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  logoBtn: { width: 38, height: 38, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2, alignItems: 'center', justifyContent: 'center' },
  logoBtnActive: { borderColor: colors.neon, backgroundColor: colors.neonSoft },
  destGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  destCard: { flex: 1, minWidth: 260, backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.md, padding: spacing.lg, gap: 10 },
  destTop: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  destIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  destType: { color: colors.muted2, fontSize: 10, fontWeight: font.semi, letterSpacing: 0.3 },
  destNumber: { color: colors.white, fontSize: 14, fontWeight: font.bold, marginTop: 2 },
  destDesc: { color: colors.muted, fontSize: 11 },
  destActions: { flexDirection: 'row', gap: 6 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md },
  noteText: { color: colors.text, fontSize: 11, lineHeight: 16, flex: 1 },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  planName: { color: colors.white, fontSize: 17, fontWeight: font.black },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  dataLabel: { color: colors.muted, fontSize: 12 },
  dataValue: { color: colors.text, fontSize: 12, fontWeight: font.semi },
  methodChips: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  methodChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.navy2 },
  methodChipActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  methodChipText: { color: colors.muted, fontSize: 12, fontWeight: font.semi },
  methodChipTextActive: { color: colors.navy, fontWeight: font.bold },
  planCard: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.lg, gap: 10, backgroundColor: colors.navy2 },
  planHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  planPrice: { color: colors.neon, fontSize: 14, fontWeight: font.bold },
  planFeature: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  planFeatureText: { color: colors.muted, fontSize: 11 },
});
