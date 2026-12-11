import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { ArrowRight, Check, ChevronLeft, Lock, ShieldCheck, Sparkles } from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, COUNTIES, PaymentMethod } from '@/lib/types';

const LOGOS = ['🏪', '🍲', '🔧', '🧺', '💇🏾‍♀️', '🏗️', '🚕', '💊', '👗', '📱', '🌾', '🎓', '🛠️', '🎉', '🏨', '🚗'];

const METHOD_OPTIONS: { value: PaymentMethod; label: string; hint: string }[] = [
  { value: 'till', label: 'Till Number', hint: 'Buy Goods & Services' },
  { value: 'paybill', label: 'PayBill', hint: 'Account-based' },
  { value: 'pochi', label: 'Pochi la Biashara', hint: 'Send money' },
];

export default function RegisterScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { register } = useApp();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    businessName: '',
    phone: '',
    email: '',
    password: '',
    confirm: '',
    location: '',
    county: 'Nairobi',
    category: CATEGORIES[0],
    logo: '🏪',
    destinationType: 'till' as PaymentMethod,
    destinationNumber: '',
    destinationAccount: '',
    destinationDescription: '',
  });
  const [consent, setConsent] = useState(false);
  const [countyOpen, setCountyOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setError('');
  };

  const step1Valid = form.fullName.trim() && form.businessName.trim() && form.phone.trim() && form.email.trim() && form.password.length >= 6 && form.confirm === form.password;
  const step2Valid = form.location.trim() && form.county && form.category;
  const step3Valid = form.destinationNumber.trim() && (form.destinationType !== 'paybill' || form.destinationAccount.trim());

  const next = () => {
    setError('');
    if (step === 1) {
      if (!form.fullName.trim() || !form.businessName.trim()) return setError('Please enter your full name and business name.');
      if (!form.email.trim() || !form.email.includes('@')) return setError('Please enter a valid email address.');
      if (form.password.length < 6) return setError('Password must be at least 6 characters.');
      if (form.password !== form.confirm) return setError('Passwords do not match.');
      setStep(2);
    } else if (step === 2) {
      if (!form.location.trim()) return setError('Please enter your business location.');
      setStep(3);
    }
  };

  const submit = () => {
    setError('');
    if (!consent) return setError('Please accept the terms and privacy policy to continue.');
    if (!form.destinationNumber.trim()) return setError('Enter your first M-Pesa destination number.');
    const result = register({
      fullName: form.fullName,
      businessName: form.businessName,
      phone: form.phone,
      email: form.email,
      password: form.password,
      location: form.location,
      county: form.county,
      category: form.category,
      logo: form.logo,
      destinationType: form.destinationType,
      destinationNumber: form.destinationNumber,
      destinationAccount: form.destinationAccount,
      destinationDescription: form.destinationDescription,
    });
    if (!result.ok) return setError(result.error ?? 'Unable to create account.');
    router.replace('/dashboard');
  };

  const progress = useMemo(() => (step / 3) * 100, [step]);

  return (
    <SiteShell>
      <ScrollView>
        <View style={[styles.wrap, { flexDirection: desktop ? 'row' : 'column' }]}>
          <View style={styles.sidePanel}>
            <Badge label="REAL MODE REGISTRATION" tone="neon" dot />
            <Text style={styles.sideTitle}>Create your merchant account.</Text>
            <Text style={styles.sideSub}>
              Three short steps. Add your business details, then your genuine M-Pesa destination, and you're ready to generate QR codes.
            </Text>

            <View style={styles.stepsList}>
              {[
                { n: 1, title: 'Account & business', desc: 'Who you are and what you sell' },
                { n: 2, title: 'Location & category', desc: 'Where customers find you' },
                { n: 3, title: 'M-Pesa destination', desc: 'Where payments should go' },
              ].map((s) => (
                <View key={s.n} style={styles.stepRow}>
                  <View style={[styles.stepCircle, step >= s.n && styles.stepCircleActive]}>
                    {step > s.n ? <Check color={colors.navy} size={14} /> : <Text style={[styles.stepNum, step >= s.n && { color: colors.navy }]}>{s.n}</Text>}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.stepTitle, step === s.n && { color: colors.white }]}>{s.title}</Text>
                    <Text style={styles.stepDesc}>{s.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.safetyBox}>
              <ShieldCheck color={colors.neon} size={18} />
              <Text style={styles.safetyText}>
                We never ask for M-Pesa API credentials, Daraja access or customer PINs. Your M-Pesa funds always settle directly to your own number.
              </Text>
            </View>
          </View>

          <Card style={styles.formCard}>
            <View style={styles.formTop}>
              <Text style={styles.formTitle}>Step {step} of 3</Text>
              <Text style={styles.formTitleSub}>{step === 1 ? 'Account details' : step === 2 ? 'Business profile' : 'Payment destination'}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>

            {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

            {step === 1 ? (
              <View style={styles.fields}>
                <Input label="Full name" required value={form.fullName} onChangeText={(t) => set({ fullName: t })} placeholder="e.g. Njeri Kamau" />
                <Input label="Business name" required value={form.businessName} onChangeText={(t) => set({ businessName: t })} placeholder="e.g. Mama Njeri's Kitchen" />
                <Input label="Phone number" required value={form.phone} onChangeText={(t) => set({ phone: t })} placeholder="07XX XXX XXX" keyboardType="phone-pad" />
                <Input label="Email address" required value={form.email} onChangeText={(t) => set({ email: t })} placeholder="you@business.co.ke" keyboardType="email-address" autoCapitalize="none" />
                <Input label="Password" required value={form.password} onChangeText={(t) => set({ password: t })} placeholder="At least 6 characters" secureTextEntry hint="Use a password you don't use for your M-Pesa account." />
                <Input label="Confirm password" required value={form.confirm} onChangeText={(t) => set({ confirm: t })} placeholder="Re-enter password" secureTextEntry error={form.confirm && form.confirm !== form.password ? 'Passwords do not match' : undefined} />
              </View>
            ) : null}

            {step === 2 ? (
              <View style={styles.fields}>
                <Input label="Business location" required value={form.location} onChangeText={(t) => set({ location: t })} placeholder="e.g. Ngara Market, Stall 24" />
                <View>
                  <Text style={styles.fieldLabel}>County <Text style={{ color: colors.neon }}>*</Text></Text>
                  <Pressable style={styles.select} onPress={() => setCountyOpen((v) => !v)}>
                    <Text style={styles.selectText}>{form.county}</Text>
                    <Text style={styles.selectChevron}>▾</Text>
                  </Pressable>
                  {countyOpen ? (
                    <View style={styles.dropdown}>
                      <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                        {COUNTIES.map((c) => (
                          <Pressable key={c} style={[styles.dropdownItem, c === form.county && { backgroundColor: colors.neonSoft }]} onPress={() => { set({ county: c }); setCountyOpen(false); }}>
                            <Text style={[styles.dropdownText, c === form.county && { color: colors.neon }]}>{c}</Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                    </View>
                  ) : null}
                </View>
                <View>
                  <Text style={styles.fieldLabel}>Business category <Text style={{ color: colors.neon }}>*</Text></Text>
                  <Pressable style={styles.select} onPress={() => setCategoryOpen((v) => !v)}>
                    <Text style={styles.selectText}>{form.category}</Text>
                    <Text style={styles.selectChevron}>▾</Text>
                  </Pressable>
                  {categoryOpen ? (
                    <View style={styles.dropdown}>
                      <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                        {CATEGORIES.map((c) => (
                          <Pressable key={c} style={[styles.dropdownItem, c === form.category && { backgroundColor: colors.neonSoft }]} onPress={() => { set({ category: c }); setCategoryOpen(false); }}>
                            <Text style={[styles.dropdownText, c === form.category && { color: colors.neon }]}>{c}</Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                    </View>
                  ) : null}
                </View>
                <View>
                  <Text style={styles.fieldLabel}>Business logo</Text>
                  <Text style={styles.fieldHint}>Pick an emoji mark for your QR posters. You can change it later.</Text>
                  <View style={styles.logoGrid}>
                    {LOGOS.map((l) => (
                      <Pressable key={l} style={[styles.logoBtn, form.logo === l && styles.logoBtnActive]} onPress={() => set({ logo: l })}>
                        <Text style={{ fontSize: 20 }}>{l}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            ) : null}

            {step === 3 ? (
              <View style={styles.fields}>
                <View>
                  <Text style={styles.fieldLabel}>Payment destination type <Text style={{ color: colors.neon }}>*</Text></Text>
                  <View style={styles.methodRow}>
                    {METHOD_OPTIONS.map((m) => (
                      <Pressable key={m.value} style={[styles.methodBtn, form.destinationType === m.value && styles.methodBtnActive]} onPress={() => set({ destinationType: m.value, destinationAccount: '' })}>
                        <Text style={[styles.methodBtnLabel, form.destinationType === m.value && { color: colors.navy }]}>{m.label}</Text>
                        <Text style={[styles.methodBtnHint, form.destinationType === m.value && { color: 'rgba(4,11,22,0.7)' }]}>{m.hint}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <Input
                  label={form.destinationType === 'till' ? 'Till number' : form.destinationType === 'paybill' ? 'PayBill number' : 'Pochi phone number'}
                  required
                  value={form.destinationNumber}
                  onChangeText={(t) => set({ destinationNumber: t })}
                  placeholder={form.destinationType === 'pochi' ? '07XX XXX XXX' : 'e.g. 8845120'}
                  keyboardType={form.destinationType === 'pochi' ? 'phone-pad' : 'number-pad'}
                  hint="Enter the exact number on your M-Pesa statement. This is where real customer payments will go."
                />
                {form.destinationType === 'paybill' ? (
                  <Input label="Account number / reference" required value={form.destinationAccount} onChangeText={(t) => set({ destinationAccount: t })} placeholder="e.g. SAV-INV or your business shortcode" />
                ) : null}
                <Input label="Payment description" value={form.destinationDescription} onChangeText={(t) => set({ destinationDescription: t })} placeholder={form.destinationType === 'till' ? 'e.g. Counter sales' : 'e.g. Catering deposits'} />

                <Pressable style={styles.consentRow} onPress={() => setConsent((v) => !v)}>
                  <View style={[styles.checkbox, consent && styles.checkboxOn]}>{consent ? <Check color={colors.navy} size={13} /> : null}</View>
                  <Text style={styles.consentText}>
                    I confirm these are my real business and M-Pesa details, and I agree to the{' '}
                    <Link href="/terms"><Text style={styles.consentLink}>terms</Text></Link> and{' '}
                    <Link href="/privacy"><Text style={styles.consentLink}>privacy policy</Text></Link>.
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.formActions}>
              {step > 1 ? (
                <Button label="Back" variant="secondary" icon={<ChevronLeft color={colors.text} size={16} />} onPress={() => { setError(''); setStep((s) => s - 1); }} />
              ) : (
                <Link href="/login" asChild><Pressable><Text style={styles.signinLink}>Already have an account? Sign in</Text></Pressable></Link>
              )}
              <View style={{ flex: 1 }} />
              {step < 3 ? (
                <Button
                  label="Continue"
                  rightIcon={<ArrowRight color={colors.navy} size={16} />}
                  onPress={next}
                  disabled={step === 1 ? !step1Valid : !step2Valid}
                />
              ) : (
                <Button
                  label="Create account & continue"
                  rightIcon={<ArrowRight color={colors.navy} size={16} />}
                  onPress={submit}
                  disabled={!step3Valid || !consent}
                />
              )}
            </View>

            <View style={styles.lockRow}>
              <Lock color={colors.muted2} size={12} />
              <Text style={styles.lockText}>Your data is stored securely. We never request your M-Pesa PIN.</Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  wrap: { maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 44, gap: 40, alignItems: 'flex-start' },
  sidePanel: { flex: 1, minWidth: 300, maxWidth: 500, gap: 18, paddingTop: 8 },
  sideTitle: { color: colors.white, fontSize: 32, lineHeight: 38, fontWeight: font.black, letterSpacing: -0.8 },
  sideSub: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  stepsList: { gap: 16, marginTop: 6 },
  stepRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepCircle: {
    width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  stepCircleActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  stepNum: { color: colors.muted, fontSize: 12, fontWeight: font.bold },
  stepTitle: { color: colors.muted, fontSize: 13, fontWeight: font.bold },
  stepDesc: { color: colors.muted2, fontSize: 11, marginTop: 2 },
  safetyBox: {
    flexDirection: 'row', gap: 10, backgroundColor: colors.neonSoft, borderWidth: 1,
    borderColor: colors.neonBorder, borderRadius: radius.md, padding: spacing.md, marginTop: 8,
  },
  safetyText: { color: colors.text, fontSize: 11, lineHeight: 17, flex: 1 },
  formCard: { flex: 1, minWidth: 320, maxWidth: 560, gap: 16 },
  formTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  formTitle: { color: colors.neon, fontSize: 11, fontWeight: font.bold, letterSpacing: 0.6 },
  formTitleSub: { color: colors.white, fontSize: 18, fontWeight: font.black },
  progressTrack: { height: 5, backgroundColor: colors.navy2, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 5, backgroundColor: colors.neon, borderRadius: 3 },
  errorBox: { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: 'rgba(255,92,122,0.35)', borderRadius: radius.sm, padding: 10 },
  errorText: { color: colors.danger, fontSize: 12 },
  fields: { gap: 14 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: font.semi, marginBottom: 6 },
  fieldHint: { color: colors.muted2, fontSize: 11, marginBottom: 8 },
  select: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.navy2, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: spacing.md, minHeight: 46,
  },
  selectText: { color: colors.white, fontSize: 14 },
  selectChevron: { color: colors.muted, fontSize: 14 },
  dropdown: {
    marginTop: 6, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, overflow: 'hidden',
  },
  dropdownItem: { paddingHorizontal: spacing.md, paddingVertical: 11 },
  dropdownText: { color: colors.text, fontSize: 13 },
  logoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  logoBtn: {
    width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.navy2, alignItems: 'center', justifyContent: 'center',
  },
  logoBtnActive: { borderColor: colors.neon, backgroundColor: colors.neonSoft },
  methodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  methodBtn: {
    flex: 1, minWidth: 130, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.navy2, padding: 11, gap: 3,
  },
  methodBtnActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  methodBtnLabel: { color: colors.white, fontSize: 12, fontWeight: font.bold },
  methodBtnHint: { color: colors.muted2, fontSize: 10 },
  consentRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  checkbox: {
    width: 20, height: 20, borderRadius: 5, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.navy2, alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  checkboxOn: { backgroundColor: colors.neon, borderColor: colors.neon },
  consentText: { color: colors.muted, fontSize: 12, lineHeight: 18, flex: 1 },
  consentLink: { color: colors.neon, fontWeight: font.semi },
  formActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4, flexWrap: 'wrap' },
  signinLink: { color: colors.muted, fontSize: 13 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  lockText: { color: colors.muted2, fontSize: 10 },
});
