import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SiteShell } from '@/components/SiteChrome';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { colors, font, maxWidth, spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <SiteShell>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Badge label="404" tone="warning" />
          <Text style={styles.title}>This page doesn't exist.</Text>
          <Text style={styles.text}>
            The link may be broken, or the merchant QR code may have been regenerated. Try the home page or open the QR generator.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Button label="Back to home" onPress={() => router.replace('/')} />
            <Button label="Open QR generator" variant="secondary" onPress={() => router.replace('/qr')} />
          </View>
        </Card>
      </View>
    </SiteShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, minHeight: 480 },
  card: { maxWidth: 480, width: '100%', alignItems: 'center', gap: 14 },
  title: { color: colors.white, fontSize: 24, fontWeight: font.black, textAlign: 'center' },
  text: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', maxWidth: maxWidth / 2 },
});
