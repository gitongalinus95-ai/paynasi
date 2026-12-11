import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, font, radius, spacing } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'demo' | 'dark';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textColor?: string;
}

const heights: Record<Size, number> = { sm: 36, md: 46, lg: 54 };

export function Button({
  label, onPress, variant = 'primary', size = 'md', icon, rightIcon,
  disabled, loading, fullWidth, style, textColor,
}: Props) {
  const palette = getPalette(variant);
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed, hovered }: any) => [
        styles.base,
        {
          height: heights[size],
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ translateY: hovered && !disabled ? -1 : 0 }],
        },
        fullWidth && styles.full,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} size="small" />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text style={[styles.label, { color: textColor ?? palette.text, fontSize: size === 'sm' ? 13 : size === 'lg' ? 17 : 15 }]}>
            {label}
          </Text>
          {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

function getPalette(variant: Variant) {
  switch (variant) {
    case 'secondary':
      return { bg: colors.surfaceAlt, border: colors.border, text: colors.text };
    case 'ghost':
      return { bg: 'transparent', border: 'transparent', text: colors.muted };
    case 'danger':
      return { bg: colors.dangerSoft, border: 'rgba(255,92,122,0.4)', text: colors.danger };
    case 'demo':
      return { bg: colors.warning, border: colors.warning, text: '#231A03' };
    case 'dark':
      return { bg: colors.navy2, border: colors.border, text: colors.white };
    default:
      return { bg: colors.neon, border: colors.neon, text: colors.navy };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  full: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { alignItems: 'center', justifyContent: 'center' },
  label: { fontWeight: font.bold, letterSpacing: 0.2 },
});
