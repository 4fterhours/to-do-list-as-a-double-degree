import { Children, Fragment, type ReactNode } from 'react';
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';

/** Kartu putih berisi baris-baris input dengan pemisah tipis. */
export function FormCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const today = colors.today;
  const items = Children.toArray(children);

  return (
    <View style={[styles.card, { backgroundColor: today.card }]}>
      {items.map((child, index) => (
        <Fragment key={index}>
          {child}
          {index < items.length - 1 ? (
            <View style={[styles.divider, { backgroundColor: today.divider }]} />
          ) : null}
        </Fragment>
      ))}
    </View>
  );
}

type RowProps = {
  label: string;
  error?: string;
  hint?: string;
  onLayout?: (event: LayoutChangeEvent) => void;
  children: ReactNode;
};

/** Satu baris form: label di kiri, nilai di kanan, pesan di bawah baris. */
export function FormRow({ label, error, hint, onLayout, children }: RowProps) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View onLayout={onLayout}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: today.textPrimary }]}>{label}</Text>
        <View style={styles.value}>{children}</View>
      </View>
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
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  divider: {
    height: geometry.dividerWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: todaySpacing.formRowMinHeight,
    paddingHorizontal: todaySpacing.cardPadding,
    gap: todaySpacing.cardGap,
  },
  label: {
    ...todayTypography.fieldLabel,
    fontFamily: todayFontFamily.semiBold,
    flexShrink: 0,
  },
  value: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  message: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
    paddingHorizontal: todaySpacing.cardPadding,
    paddingBottom: todaySpacing.cardInnerGap,
  },
});
