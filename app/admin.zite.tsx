import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight, Check, Copy, Database, Eye, EyeOff, Fingerprint, KeyRound, Link2, Lock,
  Server, ShieldAlert, ShieldCheck, Users,
} from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Logo } from '@/components/ui/Logo';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { CUSTOMER_CARE, telHref } from '@/constants/contact';
import { copyText } from '@/lib/share';

export const ADMIN_PORTAL_PATH = '/admin.zite';

export default function AdminPortalScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const router = useRouter();
  const { loginAdmin, session, logout } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const portalUrl = `paynasi.co.ke${ADMIN_PORTAL_PATH}`;

  const copyLink = async () => {
    const ok = await copyText(`https://${portalUrl}`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (session?.role === 'admin') {
    return (
      <View style={styles.page}>
        <AdminTopBar />
        <View style={styles.center}>
          <Card style={styles.centerCard}>
            <View style={styles.bigIcon}><ShieldCheck color={colors.neon} size={30} /></View>
            <Text style={styles.centerTitle}>Admin session active</Text>
            <Text style={styles.centerText}>
              The admin session is active. The console keeps real and demo data strictly separated.
            </Text>
            <Button label="Open admin console" fullWidth rightIcon={<ArrowRight color={colors.navy} size={17} />} onPress={() => router.replace('/admin')} />
            <Button label="Sign out of admin" variant="ghost" fullWidth onPress={() => { logout(); router.replace('/'); }} />
          </Card>
        </View>
      </View>
    );
  }

  const submit = () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Enter the administrator email and password.');
      return;
    }
    setBusy(true);
    const result = loginAdmin(email.trim(), password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.');
      return;
    }
    router.replace('/admin');
  };

  return (
    <View style={styles.page}>
      <AdminTopBar />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.layout, { flexDirection: desktop ? 'row' : 'column' }]}>
          {/* Admin notice panel */}
          <View style={styles.leftCol}>
            <View style={styles.eyebrowRow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrow}>RESTRICTED AREA</Text>
            </View>
            <Text style={styles.title}>Administrator portal</Text>
            <Text style={styles.subtitle}>
              Separate from the merchant sign-in. This console manages real and demo vendors, QR codes,
              payment records, subscriptions and support.
            </Text>

            <View style={styles.linkCard}>
              <View style={styles.linkHead}>
                <Link2 color={colors.neon} size={15} />
                <Text style={styles.linkLabel}>ADMIN ACCESS LINK</Text>
              </View>
              <Text style={styles.linkValue} numberOfLines={1}>{portalUrl}</Text>
              <Pressable style={styles.copyBtn} onPress={copyLink}>
                {copied ? <Check color={colors.neon} size={13} /> : <Copy color={colors.muted} size={13} />}
                <Text style={styles.copyText}>{copied ? 'Copied' : 'Copy link'}</Text>
              </Pressable>
              <Text style={styles.linkNote}>Bookmark this link. Admin sign-in is not shown on the merchant login page.</Text>
            </View>

            <View style={styles.ruleList}>
              {[
                { icon: ShieldAlert, text: 'Authorised platform staff only. All admin actions are recorded.' },
                { icon: Database, text: 'Real and demo environments stay strictly separate.' },
                { icon: Fingerprint, text: 'M-Pesa PINs and Daraja credentials are never requested.' },
              ].map(({ icon: Icon, text }) => (
                <View key={text} style={styles.ruleRow}>
                  <Icon color={colors.warning} size={15} />
                  <Text style={styles.ruleText}>{text}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Sign-in card */}
          <View style={styles.rightCol}>
            <Card style={styles.formCard}>
              <View style={styles.formHead}>
                <View style={styles.formIcon}><KeyRound color={colors.neon} size={18} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formTitle}>Admin sign in</Text>
                  <Text style={styles.formSub}>Console access for platform administrators.</Text>
                </View>
                <Badge label="ADMIN" tone="demo" />
              </View>

              {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

              <View style={styles.fields}>
                <Input
                  label="Administrator email"
                  required
                  value={email}
                  onChangeText={(t) => { setEmail(t); setError(''); }}
                  placeholder="admin@paynasi.co.ke"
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
                    placeholder="Enter admin password"
                    secureTextEntry={!showPw}
                    autoComplete="password"
                  />
                  <Pressable style={styles.eyeBtn} onPress={() => setShowPw((v) => !v)}>
                    {showPw ? <EyeOff color={colors.muted} size={17} /> : <Eye color={colors.muted} size={17} />}
                  </Pressable>
                </View>
              </View>

              <Button
                label={busy ? 'Verifying…' : 'Enter admin console'}
                loading={busy}
                size="lg"
                fullWidth
                icon={<Server color={colors.navy} size={17} />}
                rightIcon={<ArrowRight color={colors.navy} size={17} />}
                onPress={submit}
              />

              <View style={styles.securityRow}>
                <Lock color={colors.muted2} size={13} />
                <Text style={styles.securityText}>Never share admin credentials. Sign out when you leave a shared machine.</Text>
              </View>

              <View style={styles.footRow}>
                <Pressable onPress={() => router.replace('/login')} style={styles.footLinkWrap}>
                  <Users color={colors.muted} size={13} />
                  <Text style={styles.footLink}>Merchant sign in</Text>
                </Pressable>
                <Pressable onPress={() => Linking.openURL(telHref)} style={styles.footLinkWrap}>
                  <Text style={styles.footMuted}>Support · {CUSTOMER_CARE.display}</Text>
                </Pressable>
              </View>
            </Card>

            <Text style={styles.pageNote}>
              Not an administrator? Return to the merchant app — no admin tools or records are visible there.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function AdminTopBar() {
  const router = useRouter();
  return (
    <View style={styles.topBar}>
      <View style={styles.topBarInner}>
        <Pressable style={styles.brandRow} onPress={() => router.replace('/')}>
          <Logo />
        </Pressable>
        <View style={styles.topRight}>
          <View style={styles.restrictedPill}>
            <ShieldAlert color={colors.warning} size={12} />
            <Text style={styles.restrictedText}>ADMIN · RESTRICTED</Text>
          </View>
          <Pressable onPress={() => router.replace('/login')} style={styles.merchantLink}>
            <Text style={styles.merchantLinkText}>Merchant sign in</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#02060C', minHeight: '100%' },
  topBar: { backgroundColor: '#04090F', borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  topBarInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  restrictedPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.warningSoft,
    borderWidth: 1, borderColor: 'rgba(255,200,87,0.35)', borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 4,
  },
  restrictedText: { color: colors.warning, fontSize: 9.5, fontWeight: font.black, letterSpacing: 0.9 },
  merchantLink: { paddingHorizontal: 6, paddingVertical: 4 },
  merchantLinkText: { color: colors.muted, fontSize: 12, fontWeight: font.semi },
  scroll: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, maxWidth, width: '100%', alignSelf: 'center' },
  layout: { gap: spacing.xl, alignItems: 'flex-start' },
  leftCol: { flex: 1.1, gap: 14, width: '100%' },
  rightCol: { flex: 0.9, gap: 12, width: '100%', maxWidth: 440 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrowDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.warning },
  eyebrow: { color: colors.warning, fontSize: 10.5, fontWeight: font.black, letterSpacing: 1.6 },
  title: { color: colors.white, fontSize: 36, lineHeight: 42, fontWeight: font.black, letterSpacing: -1 },
  subtitle: { color: colors.muted, fontSize: 13.5, lineHeight: 21, maxWidth: 520 },
  linkCard: {
    gap: 7, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, padding: spacing.md, marginTop: 4, maxWidth: 460,
  },
  linkHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkLabel: { color: colors.muted2, fontSize: 9, fontWeight: font.bold, letterSpacing: 1.1 },
  linkValue: { color: colors.neon, fontSize: 13, fontWeight: font.bold, fontFamily: 'monospace' as any },
  copyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start',
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 4,
  },
  copyText: { color: colors.muted, fontSize: 10, fontWeight: font.semi },
  linkNote: { color: colors.muted2, fontSize: 10, lineHeight: 15 },
  ruleList: { gap: 9, marginTop: 4 },
  ruleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  ruleText: { color: colors.muted, fontSize: 11.5, lineHeight: 17, flex: 1 },
  formCard: { gap: 14 },
  formHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  formIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center',
  },
  formTitle: { color: colors.white, fontSize: 18, fontWeight: font.black },
  formSub: { color: colors.muted2, fontSize: 11, marginTop: 2 },
  errorBox: { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: 'rgba(255,92,122,0.35)', borderRadius: radius.sm, padding: 10 },
  errorText: { color: colors.danger, fontSize: 12 },
  fields: { gap: 14 },
  eyeBtn: { position: 'absolute', right: 14, top: 38, padding: 4 },
  securityRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  securityText: { color: colors.muted2, fontSize: 10.5, flex: 1 },
  footRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10,
    borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: 12, flexWrap: 'wrap',
  },
  footLinkWrap: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footLink: { color: colors.neon, fontSize: 11.5, fontWeight: font.semi },
  footMuted: { color: colors.muted2, fontSize: 10.5 },
  pageNote: { color: colors.muted2, fontSize: 10.5, lineHeight: 16, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  centerCard: { maxWidth: 440, width: '100%', alignItems: 'center', gap: 13 },
  bigIcon: { width: 60, height: 60, borderRadius: 18, backgroundColor: colors.neonSoft, borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center' },
  centerTitle: { color: colors.white, fontSize: 20, fontWeight: font.black },
  centerText: { color: colors.muted, fontSize: 12.5, lineHeight: 19, textAlign: 'center' },
});
