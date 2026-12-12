import React, { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { ArrowRight, LayoutDashboard, Menu, Phone, ShieldCheck, X } from 'lucide-react-native';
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

export function SiteFooter() {
  const router = useRouter();
  const go = (href: string) => router.push(href as any);
  return (
    <View style={styles.footer}>
      <View style={styles.footerInner}>
        <View style={styles.footerBrand}>
          <Logo />
          <Text style={styles.footerBlurb}>
            A QR payment information platform for Kenyan merchants. Generate QR codes that point to your
            existing M-Pesa Till, PayBill or Pochi destination.
          </Text>
          <View style={styles.trustRow}>
            <ShieldCheck color={colors.neon} size={16} />
            <Text style={styles.trustText}>No M-Pesa API keys · No fund holding · No PIN requests</Text>
          </View>
          <Pressable style={styles.trustRow} onPress={() => Linking.openURL(telHref)}>
            <Phone color={colors.neon} size={15} />
            <Text style={styles.trustText}>
              Customer care <Text style={styles.careNumber}>{CUSTOMER_CARE.display}</Text>
            </Text>
          </Pressable>
        </View>
        <View style={styles.footerCols}>
          <FooterCol
            title="Platform"
            links={[
              ['Real Mode', '/real'],
              ['Demo Mode', '/demo'],
              ['QR Generator', '/qr'],
              ['M-PESA QR', '/mpesa-qr'],
              ['Payment instructions', '/instructions'],
              ['Dashboard', '/dashboard'],
            ]}
            onPress={go}
          />
          <FooterCol
            title="Company"
            links={[
              ['How it works', '/how-it-works'],
              ['Support', '/support'],
              ['Admin', '/admin'],
              ['Merchant login', '/login'],
            ]}
            onPress={go}
          />
          <FooterCol
            title="Legal"
            links={[
              ['Terms & conditions', '/terms'],
              ['Privacy policy', '/privacy'],
              ['Licences & protocols', '/licenses'],
            ]}
            onPress={go}
          />
        </View>
      </View>
      <View style={styles.footerBottom}>
        <Text style={styles.footerNote}>
          © {new Date().getFullYear()} PAYNASI. All rights reserved. Paynasi is not a payment
          processor, wallet, bank or money-holding intermediary. All payments go directly to the merchant's
          existing Safaricom M-Pesa destination.
        </Text>
        <Text style={styles.powered}>Designed by Linnus Gitonga</Text>
      </View>
    </View>
  );
}

function FooterCol({ title, links, onPress }: { title: string; links: [string, string][]; onPress: (href: string) => void }) {
  return (
    <View style={styles.footerCol}>
      <Text style={styles.footerTitle}>{title}</Text>
      {links.map(([label, href]) => (
        <Pressable key={href} onPress={() => onPress(href)}>
          <Text style={styles.footerLink}>{label}</Text>
        </Pressable>
      ))}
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
  footer: { backgroundColor: '#03070E', borderTopWidth: 1, borderTopColor: colors.borderSoft, marginTop: 40 },
  footerInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl,
    paddingVertical: 44, flexDirection: 'row', flexWrap: 'wrap', gap: 40, justifyContent: 'space-between',
  },
  footerBrand: { flex: 1, minWidth: 280, maxWidth: 420, gap: 14 },
  footerBlurb: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  trustText: { color: colors.muted2, fontSize: 11 },
  careNumber: { color: colors.neon, fontWeight: font.bold },
  footerCols: { flexDirection: 'row', flexWrap: 'wrap', gap: 44 },
  footerCol: { gap: 9, minWidth: 120 },
  footerTitle: { color: colors.white, fontSize: 12, fontWeight: font.bold, letterSpacing: 1, marginBottom: 3 },
  footerLink: { color: colors.muted, fontSize: 13 },
  footerBottom: {
    borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.xl,
    paddingVertical: 20, gap: 10, maxWidth, width: '100%', alignSelf: 'center',
  },
  footerNote: { color: colors.muted2, fontSize: 11, lineHeight: 17, maxWidth: 900 },
  powered: { color: colors.neon, fontSize: 11, fontWeight: font.bold, letterSpacing: 0.5 },
});
