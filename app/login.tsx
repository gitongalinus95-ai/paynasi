import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, Linking, ImageBackground } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, Sparkles, Store } from 'lucide-react-native';
import { SiteShell } from '@/components/SiteChrome';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { CUSTOMER_CARE, telHref } from '@/constants/contact';
import { useApp } from '@/context/AppContext';

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { login, enterDemo, session } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session) {
    return (
      <SiteShell>
        <View style={styles.center}>
          <Card style={{ maxWidth: 460, width: '100%', alignItems: 'center', gap: 14 }}>
            <ShieldCheck color={colors.neon} size={32} />
            <Text style={styles.alreadyTitle}>You're already signed in</Text>
            <Text style={styles.alreadySub}>Continue to your dashboard to manage QR codes and payment records.</Text>
            <Button label="Open dashboard" fullWidth onPress={() => router.replace(session.role === 'admin' ? '/admin' : '/dashboard')} />
            <Button label="Sign out" variant="ghost" onPress={() => router.replace('/')} />
          </Card>
        </View>
      </SiteShell>
    );
  }

  const submit = () => {
    setError('');
    setBusy(true);
    const result = login(email, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.');
      return;
    }
    router.replace('/dashboard');
  };

  const quickDemo = () => {
    enterDemo();
    router.replace('/dashboard');
  };

  return (
    <SiteShell>
      <ScrollView>
        <View style={[styles.wrap, { flexDirection: desktop ? 'row' : 'column' }]}>
          <ImageBackground
            source={require('../assets/images/backgrounds/login.jpg')}
            style={styles.brandPanel}
            imageStyle={styles.brandPanelImage}
          >
            <View pointerEvents="none" style={styles.brandPanelOverlay} />
            <Badge label="MERCHANT PORTAL" tone="neon" dot />
            <Text style={styles.brandTitle}>Welcome back to PAYNASI.</Text>
            <Text style={styles.brandSub}>
              Sign in to manage your QR codes, record payments and keep your M-Pesa collections organised.
            </Text>
            <View style={styles.benefits}>
              {[
                'Generate and print branded QR codes',
                'Record payments with transaction codes',
                'Export records to PDF and Excel',
                'Real and demo merchants stay separate',
              ].map((b) => (
                <View key={b} style={styles.benefitRow}>
                  <CheckCircle2 color={colors.neon} size={16} />
                  <Text style={styles.benefitText}>{b}</Text>
                </View>
              ))}
            </View>
            <View style={styles.demoBlock}>
              <Sparkles color={colors.warning} size={18} />
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={styles.demoTitle}>Just exploring?</Text>
                <Text style={styles.demoText}>Jump straight into the sandbox demo merchant — no credentials needed.</Text>
                <Button label="Enter demo mode" variant="demo" size="sm" onPress={quickDemo} />
              </View>
            </View>
          </ImageBackground>

          <Card style={styles.formCard}>
            <View style={styles.merchantHeader}>
              <View style={styles.merchantHeaderIcon}><Store color={colors.neon} size={18} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.formTitle}>Merchant sign in</Text>
                <Text style={styles.formSub}>Use the email and password you registered with.</Text>
              </View>
            </View>

            {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

            <View style={styles.fields}>
              <Input
                label="Email address"
                required
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
                placeholder="you@business.co.ke"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              <View>
                <Input
                  label="Password"
                  required
                  value={password}
                  onChangeText={(t) => { setPassword(t); setError(''); }}
                  placeholder="Enter your password"
                  secureTextEntry={!showPw}
                  autoComplete="password"
                />
                <Pressable style={styles.eyeBtn} onPress={() => setShowPw((v) => !v)}>
                  {showPw ? <EyeOff color={colors.muted} size={17} /> : <Eye color={colors.muted} size={17} />}
                </Pressable>
              </View>
            </View>

            <Button
              label={busy ? 'Signing in…' : 'Sign in'}
              loading={busy}
              size="lg"
              fullWidth
              rightIcon={<ArrowRight color={colors.navy} size={18} />}
              onPress={submit}
            />

            <View style={styles.formFoot}>
              <Text style={styles.footText}>New to Paynasi?</Text>
              <Link href="/register" asChild>
                <Pressable><Text style={styles.footLink}>Create a merchant account</Text></Pressable>
              </Link>
            </View>

            <Link href="/admin.zite" asChild>
              <Pressable style={styles.adminPortalRow}>
                <ShieldCheck color={colors.muted2} size={13} />
                <Text style={styles.adminPortalText}>
                  Administrator? <Text style={styles.adminPortalLink}>Sign in to the admin portal</Text>
                </Text>
                <ArrowRight color={colors.muted2} size={13} />
              </Pressable>
            </Link>

            <View style={styles.securityRow}>
              <Lock color={colors.muted2} size={13} />
              <Text style={styles.securityText}>
                We never ask for your M-Pesa PIN or Safaricom credentials.
              </Text>
            </View>

            <Pressable style={styles.careRow} onPress={() => Linking.openURL(telHref)}>
              <Phone color={colors.neon} size={13} />
              <Text style={styles.careText}>
                Need help signing in? Customer care <Text style={styles.careNumber}>{CUSTOMER_CARE.display}</Text>
              </Text>
            </Pressable>
          </Card>
        </View>
      </ScrollView>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  alreadyTitle: { color: colors.white, fontSize: 20, fontWeight: font.bold },
  alreadySub: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  wrap: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 44,
    gap: 40, alignItems: 'flex-start',
  },
  brandPanel: {
    flex: 1, minWidth: 300, gap: 18, maxWidth: 560, paddingTop: 12,
    borderRadius: radius.lg, padding: spacing.xl, overflow: 'hidden',
    borderWidth: 1, borderColor: colors.borderSoft,
  },
  brandPanelImage: { borderRadius: radius.lg, opacity: 0.9 },
  brandPanelOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(4,11,22,0.62)' },
  brandTitle: { color: colors.white, fontSize: 34, lineHeight: 40, fontWeight: font.black, letterSpacing: -0.8 },
  brandSub: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  benefits: { gap: 10 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  benefitText: { color: colors.text, fontSize: 13 },
  demoBlock: {
    flexDirection: 'row', gap: 12, backgroundColor: colors.warningSoft, borderWidth: 1,
    borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.lg, alignItems: 'flex-start',
  },
  demoTitle: { color: colors.warning, fontSize: 12, fontWeight: font.bold },
  demoText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  formCard: { flex: 1, minWidth: 320, maxWidth: 460, gap: 14 },
  toggle: {
    flexDirection: 'row', backgroundColor: colors.navy2, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, padding: 4,
  },
  toggleBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.sm },
  toggleActive: { backgroundColor: colors.neon },
  toggleText: { color: colors.muted, fontSize: 12, fontWeight: font.semi },
  toggleTextActive: { color: colors.navy, fontWeight: font.bold },
  merchantHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  merchantHeaderIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  adminPortalRow: {
    flexDirection: 'row', alignItems: 'center', gap: 7, justifyContent: 'center',
    paddingTop: 12, marginTop: 2, borderTopWidth: 1, borderTopColor: colors.borderSoft,
  },
  adminPortalText: { color: colors.muted, fontSize: 11 },
  adminPortalLink: { color: colors.neon, fontWeight: font.bold },
  formTitle: { color: colors.white, fontSize: 20, fontWeight: font.black },
  formSub: { color: colors.muted, fontSize: 13, marginTop: -8, lineHeight: 19 },
  errorBox: { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: 'rgba(255,92,122,0.35)', borderRadius: radius.sm, padding: 10 },
  errorText: { color: colors.danger, fontSize: 12 },
  fields: { gap: 14 },
  eyeBtn: { position: 'absolute', right: 14, top: 38, padding: 4 },
  formFoot: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' },
  footText: { color: colors.muted, fontSize: 13 },
  footLink: { color: colors.neon, fontSize: 13, fontWeight: font.semi },
  securityRow: { flexDirection: 'row', alignItems: 'center', gap: 7, justifyContent: 'center', marginTop: 2 },
  securityText: { color: colors.muted2, fontSize: 11 },
  careRow: { flexDirection: 'row', alignItems: 'center', gap: 7, justifyContent: 'center', marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.borderSoft },
  careText: { color: colors.muted, fontSize: 11 },
  careNumber: { color: colors.neon, fontWeight: font.bold },
});
