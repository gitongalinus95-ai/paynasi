import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, usePathname, useRouter } from 'expo-router';
import {
  BookOpen, ExternalLink, LayoutDashboard, LifeBuoy, LogOut, QrCode, ReceiptText, ScanLine,
  ShieldCheck, Smartphone, UserRound, Users, Wallet,
} from 'lucide-react-native';
import { colors, font, maxWidth, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { Logo } from './ui/Logo';
import { Badge } from './ui/Badge';

const VENDOR_NAV = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'QR Codes', href: '/qr', icon: QrCode },
  { label: 'M-PESA QR', href: '/mpesa-qr', icon: Smartphone },
  { label: 'Poster Designer', href: '/poster', icon: ScanLine },
  { label: 'Transactions', href: '/transactions', icon: ReceiptText },
  { label: 'Payment Instructions', href: '/instructions', icon: Smartphone },
  { label: 'Business Profile', href: '/profile', icon: UserRound },
  { label: 'How It Works', href: '/how-it-works', icon: BookOpen },
  { label: 'Support', href: '/support', icon: LifeBuoy },
];

const ADMIN_NAV = [
  { label: 'Admin Overview', href: '/admin', icon: ShieldCheck },
  { label: 'Vendors', href: '/admin?tab=vendors', icon: Users },
  { label: 'QR Codes', href: '/admin?tab=qrs', icon: QrCode },
  { label: 'Payment Records', href: '/admin?tab=payments', icon: ReceiptText },
  { label: 'Subscriptions', href: '/admin?tab=subscriptions', icon: Wallet },
  { label: 'Support', href: '/admin?tab=support', icon: LifeBuoy },
];

function navActive(item: { href: string }, pathname: string, tab?: string): boolean {
  if (item.href.includes('?')) {
    const [path, query] = item.href.split('?');
    const wanted = new URLSearchParams(query).get('tab');
    return pathname === path && (tab || 'overview') === wanted;
  }
  if (item.href === '/admin') return pathname === '/admin' && (!tab || tab === 'overview');
  return pathname === item.href;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 980;
  const pathname = usePathname();
  const params = useLocalSearchParams<{ tab?: string }>();
  const activeTab = typeof params.tab === 'string' ? params.tab : undefined;
  const router = useRouter();
  const { currentVendor, session, activeMode, logout } = useApp();
  const isAdmin = session?.role === 'admin';
  const nav = isAdmin ? ADMIN_NAV : VENDOR_NAV;

  const handleLogout = () => {
    logout();
    router.replace(isAdmin ? '/admin.zite' : '/');
  };

  return (
    <View style={styles.page}>
      <View style={styles.topbar}>
        <View style={styles.topbarInner}>
          <Pressable onPress={() => router.push(isAdmin ? '/admin' : '/dashboard')}>
            <Logo />
          </Pressable>
          <View style={styles.topRight}>
            {isAdmin ? (
              <Badge label="ADMIN" tone="blue" dot />
            ) : (
              <Badge
                label={activeMode === 'demo' ? 'DEMO MODE' : 'REAL MODE'}
                tone={activeMode === 'demo' ? 'demo' : 'neon'}
                dot
              />
            )}
            <Pressable style={styles.iconBtn} onPress={() => router.push('/')}>
              <ExternalLink color={colors.muted} size={17} />
            </Pressable>
            <Pressable style={styles.iconBtn} onPress={handleLogout}>
              <LogOut color={colors.muted} size={17} />
            </Pressable>
          </View>
        </View>
      </View>

      {!desktop ? (
        <View style={styles.mobileNav}>
          <View style={styles.mobileNavInner}>
            {nav.map((item) => {
              const active = navActive(item, pathname, activeTab);
              return (
                <Pressable key={item.href} onPress={() => router.push(item.href as any)} style={[styles.mobilePill, active && styles.mobilePillActive]}>
                  <item.icon color={active ? colors.navy : colors.muted} size={15} />
                  <Text style={[styles.mobilePillText, active && { color: colors.navy }]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={[styles.body, !desktop && { flexDirection: 'column' }]}>
        {desktop ? (
          <View style={styles.sidebar}>
            {!isAdmin && currentVendor ? (
              <View style={styles.vendorCard}>
                <View style={styles.avatar}><Text style={{ fontSize: 22 }}>{currentVendor.logo}</Text></View>
                <Text style={styles.vendorName} numberOfLines={1}>{currentVendor.businessName}</Text>
                <Text style={styles.vendorMeta} numberOfLines={1}>{currentVendor.county} · {currentVendor.plan}</Text>
              </View>
            ) : (
              <View style={styles.vendorCard}>
                <View style={[styles.avatar, { backgroundColor: colors.blueSoft }]}>
                  <ShieldCheck color={colors.blue} size={24} />
                </View>
                <Text style={styles.vendorName}>Platform Admin</Text>
                <Text style={styles.vendorMeta}>Paynasi</Text>
              </View>
            )}

            <View style={styles.navList}>
              {nav.map((item) => {
                const active = navActive(item, pathname, activeTab);
                return (
                  <Pressable
                    key={item.href}
                    onPress={() => router.push(item.href as any)}
                    style={({ hovered }: any) => [styles.navItem, hovered && { backgroundColor: colors.surfaceAlt }, active && styles.navItemActive]}
                  >
                    <item.icon color={active ? colors.navy : colors.muted} size={17} />
                    <Text style={[styles.navLabel, active && { color: colors.navy }]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sidebarFoot}>
              <View style={styles.secureRow}>
                <ShieldCheck color={colors.neon} size={14} />
                <Text style={styles.secureText}>No funds held by Paynasi</Text>
              </View>
              <Text style={styles.sidebarNote}>
                {isAdmin ? 'Real and demo data are kept separate.' : 'Payments settle directly to your M-Pesa destination.'}
              </Text>
            </View>
          </View>
        ) : null}

        <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={{ maxWidth: maxWidth, width: '100%', alignSelf: 'center' }}>
            {activeMode === 'demo' && !isAdmin ? (
              <View style={styles.demoBanner}>
                <View style={styles.demoTag}><Text style={styles.demoTagText}>DEMO</Text></View>
                <Text style={styles.demoText}>
                  You are in Demo Mode. All records, QR codes, payments and receipts are simulated samples. No real money moves.
                </Text>
              </View>
            ) : null}
            {isAdmin ? (
              <View style={styles.adminBanner}>
                <ShieldCheck color={colors.blue} size={16} />
                <Text style={styles.adminText}>Administrator console · real and demo environments are isolated</Text>
              </View>
            ) : null}
            {children}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.navy, minHeight: '100%' },
  topbar: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, zIndex: 20 },
  topbarInner: {
    maxWidth, width: '100%', alignSelf: 'center', paddingHorizontal: spacing.xl, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 34, height: 34, borderRadius: 9, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  mobileNav: { backgroundColor: colors.navy2, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  mobileNavInner: { paddingHorizontal: spacing.lg, paddingVertical: 10, gap: 8, flexDirection: 'row', flexWrap: 'wrap' },
  mobilePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 8,
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  mobilePillActive: { backgroundColor: colors.neon, borderColor: colors.neon },
  mobilePillText: { color: colors.muted, fontSize: 12, fontWeight: font.semi },
  body: { flex: 1, flexDirection: 'row' },
  sidebar: {
    width: 248, backgroundColor: colors.navy2, borderRightWidth: 1, borderRightColor: colors.borderSoft,
    padding: spacing.lg, gap: spacing.lg,
  },
  vendorCard: {
    alignItems: 'center', gap: 6, paddingVertical: spacing.lg, borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: colors.neonSoft,
    borderWidth: 1, borderColor: colors.neonBorder, alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  vendorName: { color: colors.white, fontSize: 14, fontWeight: font.bold, maxWidth: 190, textAlign: 'center' },
  vendorMeta: { color: colors.muted2, fontSize: 11, maxWidth: 190, textAlign: 'center' },
  navList: { gap: 4 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 11, borderRadius: radius.md },
  navItemActive: { backgroundColor: colors.neon },
  navLabel: { color: colors.muted, fontSize: 13, fontWeight: font.semi },
  sidebarFoot: { marginTop: 'auto', paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.borderSoft, gap: 8 },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  secureText: { color: colors.neon, fontSize: 10, fontWeight: font.semi },
  sidebarNote: { color: colors.muted2, fontSize: 10, lineHeight: 15 },
  contentScroll: { flex: 1 },
  content: { padding: spacing.xl, paddingBottom: 60 },
  demoBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.warningSoft,
    borderWidth: 1, borderColor: 'rgba(255,200,87,0.35)', borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 10, marginBottom: spacing.lg, flexWrap: 'wrap',
  },
  demoTag: { backgroundColor: colors.warning, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  demoTagText: { color: '#231A03', fontSize: 9, fontWeight: font.black, letterSpacing: 1 },
  demoText: { color: colors.warning, fontSize: 12, flexShrink: 1 },
  adminBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.blueSoft,
    borderWidth: 1, borderColor: 'rgba(77,163,255,0.3)', borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 10, marginBottom: spacing.lg,
  },
  adminText: { color: colors.blue, fontSize: 12, flexShrink: 1 },
});
