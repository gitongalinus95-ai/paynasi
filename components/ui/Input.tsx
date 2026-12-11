import React from 'react';
import { StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors, font, radius, spacing } from '@/constants/theme';

interface Props extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  prefix?: string;
}

export function Input({ label, hint, error, required, containerStyle, prefix, style, ...rest }: Props) {
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={{ color: colors.neon }}> *</Text> : null}
        </Text>
      ) : null}
      <View style={[styles.inputWrap, !!error && { borderColor: colors.danger }]}>
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          placeholderTextColor={colors.muted2}
          style={[styles.input, style]}
          {...rest}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { color: colors.text, fontSize: 13, fontWeight: font.semi },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.navy2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 46,
  },
  prefix: { color: colors.muted, marginRight: 6, fontSize: 14 },
  input: {
    flex: 1,
    color: colors.white,
    fontSize: 14,
    paddingVertical: 11,
    minHeight: 44,
    outlineStyle: 'none',
  } as any,
  hint: { color: colors.muted2, fontSize: 12 },
  error: { color: colors.danger, fontSize: 12 },
});
