import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { colors } from '@/constants/theme';

export function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.neon} size="large" />
    </View>
  );
}

export function RequireVendor({ children }: { children: (vendorId: string) => React.ReactNode }) {
  const { hydrated, currentVendor } = useApp();
  if (!hydrated) return <LoadingScreen />;
  if (!currentVendor) return <Redirect href="/login" />;
  return <>{children(currentVendor.id)}</>;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { hydrated, session } = useApp();
  if (!hydrated) return <LoadingScreen />;
  if (session?.role !== 'admin') return <Redirect href="/admin.zite" />;
  return <>{children}</>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center', minHeight: 300 },
});
