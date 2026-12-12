import React, { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { ArrowRight, LayoutDashboard, Menu, Phone, X } from 'lucide-react-native';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { CUSTOMER_CARE, telHref } from '@/constants/contact';
import { useApp } from '@/context/AppContext';
import { Logo } from './ui/Logo';
import { Button } from './ui/Button';

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Real Mode', href: '/real' },
  { label: 'Demo Mode', href: '/demo' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Licences', href: '/licenses' },
  { label: 'Support', href: '/support' },
];

export function SiteHeader() {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { session, currentVendor, logout, activeMode } = useApp();

  const dashboardHref = session?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        <Link href="/" asChild>
          <Pressable><Logo /></Pressable>
        </Link>

        {desktop ? (
          <View style={styles.nav}>
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link key={item.href} href={item.href as any} asChild>
                  <Pressable style={styles.navLink}>
                    <Text style={[styles.navText, active && { color: colors.neon }]}>{item.label}</Text>
                    {active ? <View style={styles.activeDot} /> : null}
                  </Pressable>
                </Link>
              );
            })}
          </View>
        ) : null}

        {desktop ? (
          <View style={styles.actions}>
            {session ? (
              <>
                {activeMode === 'demo' ? (
                  <View style={styles.demoPill}><Text style={styles.demoPillText}>DEMO</Text></View>
                ) : null}
                <Button
                  label={session.role === 'admin' ? 'Admin' : currentVendor?.businessName?.split(' ')[0] || 'Dashboard'}
                  variant="secondary"
                  size="sm"
                  icon={<LayoutDashboard color={colors.neon} size={15} />}
                  onPress={() => router.push(dashboardHref as any)}
                />
              </>
            ) : (
              <>
                <Button label="Sign in" variant="ghost" size="sm" onPress={() => router.push('/login')} />
                <Button
                  label="Get started"
                  size="sm"
                  icon={<ArrowRight color={colors.navy} size={15} />}
                  onPress={() => router.push('/register')}
                />
              </>
            )}
          </View>
        ) : (
          <Pressable style={styles.menuBtn} onPress={() => setOpen((v) => !v)}>
            {open ? <X color={colors.text} size={22} /> : <Menu color={colors.text} size={22} />}
          </Pressable>
        )}
      </View>

      {!desktop && open ? (
        <View style={styles.mobileMenu}>
          <ScrollView>
            {NAV.map((item) => (
              <Pressable
                key={item.href}
                style={styles.mobileLink}
                onPress={() => { setOpen(false); router.push(item.href as any); }}
              >
                <Text style={[styles.mobileLinkText, pathname === item.href && { color: colors.neon }]}>{item.label}</Text>
              </Pressable>
            ))}
            <View style={styles.mobileActions}>
              {session ? (
                <Button label="Open dashboard" fullWidth onPress={() => { setOpen(false); router.push(dashboardHref as any); }} />
              ) : (
                <>
                  <Button label="Sign in" variant="secondary" fullWidth onPress={() => { setOpen(false); router.push('/login'); }} />
                  <Button label="Create merchant account" fullWidth onPress={() => { setOpen(false); router.push('/register'); }} />
                </>
              )}
            </View>
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const FOOTER_LINKS: [string, string][] = [
  ['Real', '/real'],
  ['Demo', '/demo'],
  ['QR', '/qr'],
  ['M-PESA QR', '/mpesa-qr'],
  ['Instructions', '/instructions'],
  ['Support', '/support'],
  ['Terms', '/terms'],
  ['Privacy', '/privacy'],
  ['Licences', '/licenses'],
  ['Admin', '/admin.zite'],
];

export function SiteFooter() {
  const router = useRouter();
  const go = (href: string) => router.push(href as any);
  return (
    <View style={styles.footer}>
      <View style={styles.footerBar}>
        <Pressable style={styles.footerBrandRow} onPress={() => go('/')}>
          <Logo compact />
          <Text style={styles.footerWord}>PAYNASI</Text>
        </Pressable>

        <View style={styles.footerLinks}>
          {FOOTER_LINKS.map(([label, href]) => (
            <Pressable key={href} onPress={() => go(href)} style={({ hovered }: any) => [styles.footerLink, hovered && { backgroundColor: colors.surfaceAlt }]}>
              <Text style={styles.footerLinkText}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.carePill} onPress={() => Linking.openURL(telHref)}>
          <Phone color={colors.neon} size={13} />
          <Text style={styles.carePillText}>{CUSTOMER_CARE.display}</Text>
        </Pressable>
      </View>

      <View style={styles.footerBase}>
        <Text style={styles.footerFine}>
          © {new Date().getFullYear()} PAYNASI · Not a payment processor · No fund holding · Never asks for a PIN
        </Text>
        <Text style={styles.footerCredit}>Designed by Linnus Gitonga</Text>
      </View>
    </View>
  );
}

export function SiteShell({ children, noFooter }: { children: React.ReactNode; noFooter?: boolean }) {
  return (
    <View style={styles.page}>
      <SiteHeader />
      <View style={styles.content}>{children}</View>
      {noFooter ? null : <SiteFooter />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.navy, minHeight: '100%' },
  content: { flex: 1 },
  header: {
    backgroundColor: 'rgba(4,11,22,0.96)',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    zIndex: 50,
  },
  headerInner: {
    maxWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  navLink: { paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' },
  navText: { color: colors.muted, fontSize: 13, fontWeight: font.semi },
  activeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.neon, marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  demoPill: { backgroundColor: colors.warning, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 4 },
  demoPillText: { color: '#231A03', fontSize: 10, fontWeight: font.black, letterSpacing: 1 },
  menuBtn: {
    width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  mobileMenu: {
    backgroundColor: colors.navy2, borderTopWidth: 1, borderTopColor: colors.borderSoft,
    paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, maxHeight: 500,
  },
  mobileLink: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  mobileLinkText: { color: colors.text, fontSize: 15, fontWeight: font.semi },
  mobileActions: { gap: 10, paddingTop: spacing.lg },
  footer: {
    backgroundColor: '#03070E', borderTopWidth: 2, borderTopColor: colors.neon, marginTop: 18,
  },
  footerBar: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: 6,
    flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between',
  },
  footerBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerWord: { color: colors.white, fontSize: 12.5, fontWeight: font.black, letterSpacing: 0.6 },
  footerLinks: { flexDirection: 'row', alignItems: 'center', gap: 2, flexWrap: 'wrap', flex: 1, justifyContent: 'center', minWidth: 220 },
  footerLink: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: radius.sm },
  footerLinkText: { color: colors.muted, fontSize: 11.5, fontWeight: font.medium },
  carePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.neonBorder,
    backgroundColor: colors.neonSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5,
  },
  carePillText: { color: colors.neon, fontSize: 11, fontWeight: font.bold },
  footerBase: {
    borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: 6,
    maxWidth, width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
  },
  footerFine: { color: colors.muted2, fontSize: 10, lineHeight: 15 },
  footerCredit: { color: colors.neon, fontSize: 10, fontWeight: font.bold, letterSpacing: 0.4 },
});
