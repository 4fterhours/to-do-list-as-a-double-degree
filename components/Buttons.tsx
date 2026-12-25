import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { PressableScale } from './Motion';

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/** Tombol utama pill: latar tinta, teks terang. */
export function PrimaryButton({
  label,
  onPress,
  icon,
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      pressedOpacity={0.85}
      disabledOpacity={0.5}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={[styles.base, styles.primary, { backgroundColor: today.buttonBackground }]}
    >
      {icon ? <Ionicons name={icon} size={geometry.iconSmall} color={today.buttonIcon} /> : null}
      <Text style={[styles.primaryLabel, { color: today.buttonIcon }]}>{label}</Text>
    </PressableScale>
  );
}

/** Tombol sekunder pill: latar kartu, teks utama. */
export function SecondaryButton({
  label,
  onPress,
  icon,
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      pressedOpacity={0.7}
      disabledOpacity={0.5}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={[styles.base, styles.secondary, { backgroundColor: today.card }]}
    >
      {icon ? <Ionicons name={icon} size={geometry.iconSmall} color={today.textPrimary} /> : null}
      <Text style={[styles.secondaryLabel, { color: today.textPrimary }]}>{label}</Text>
    </PressableScale>
  );
}

/** Tombol hapus: tetap tampil di form ubah, memakai pasangan overdue. */
export function DangerButton({
  label,
  onPress,
  icon,
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      pressedOpacity={0.7}
      disabledOpacity={0.5}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={[styles.base, { backgroundColor: colors.overdue.background }]}
    >
      {icon ? <Ionicons name={icon} size={geometry.iconSmall} color={colors.overdue.text} /> : null}
      <Text style={[styles.secondaryLabel, { color: colors.overdue.text }]}>{label}</Text>
    </PressableScale>
  );
}

/** Baris tombol dengan jarak 12; tombol melebar memenuhi baris. */
export function ButtonRow({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    minHeight: todaySpacing.submitHeight,
    paddingHorizontal: todaySpacing.pillButtonPaddingX,
    borderRadius: radius.pill,
    gap: todaySpacing.cardInnerGap,
  },
  primary: {
    minHeight: todaySpacing.submitHeight,
  },
  secondary: {
    minHeight: todaySpacing.pillButtonHeight,
  },
  primaryLabel: {
    ...todayTypography.submitButton,
    fontFamily: todayFontFamily.semiBold,
  },
  secondaryLabel: {
    ...todayTypography.pillButton,
    fontFamily: todayFontFamily.semiBold,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: todaySpacing.buttonGap,
  },
});
