import type { ReactNode } from 'react';
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

import {
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';

/**
 * Label + isi + pesan kesalahan untuk satu field form.
 */

type Props = {
  label: string;
  hint?: string;
  error?: string;
  onLayout?: (event: LayoutChangeEvent) => void;
  children: ReactNode;
};

export function FormField({ label, hint, error, onLayout, children }: Props) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={styles.container} onLayout={onLayout}>
      <Text style={[styles.label, { color: today.textPrimary }]}>{label}</Text>
      {children}
      {error ? (
        <Text
          style={[styles.message, { color: colors.overdue.text }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.message, { color: today.textMuted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: todaySpacing.fieldGap,
  },
  label: {
    ...todayTypography.fieldLabel,
    fontFamily: todayFontFamily.semiBold,
  },
  message: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
  },
});
