import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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

/**
 * Header layar pengelolaan: tombol kembali bulat + judul + aksi pill.
 * Dipakai bersama oleh Jadwal, Tugas, dan form.
 */

type Props = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  actionAccessibilityLabel?: string;
  onAction?: () => void;
};

export function ScreenHeader({
  title,
  subtitle,
  actionLabel,
  actionIcon,
  actionAccessibilityLabel,
  onAction,
}: Props) {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();

  return (
    <View style={styles.container}>
      <PressableScale
        onPress={() => router.back()}
        pressedOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        hitSlop={todaySpacing.cardGap}
        style={[styles.backButton, { backgroundColor: today.card }]}
      >
        <Ionicons name="chevron-back" size={geometry.icon} color={today.textPrimary} />
      </PressableScale>

      <View style={styles.titleColumn}>
        <Text style={[styles.title, { color: today.textPrimary }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: today.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>

      {actionLabel && onAction ? (
        <PressableScale
          onPress={onAction}
          pressedOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={actionAccessibilityLabel ?? actionLabel}
          style={[styles.actionButton, { backgroundColor: today.buttonBackground }]}
        >
          {actionIcon ? (
            <Ionicons name={actionIcon} size={geometry.iconSmall} color={today.buttonIcon} />
          ) : null}
          <Text style={[styles.actionLabel, { color: today.buttonIcon }]}>{actionLabel}</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.cardGap,
  },
  backButton: {
    width: geometry.touchTarget,
    height: geometry.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  titleColumn: {
    flex: 1,
    minWidth: 0,
    gap: todaySpacing.infoGap,
  },
  title: {
    ...todayTypography.pageTitle,
    fontFamily: todayFontFamily.bold,
  },
  subtitle: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: todaySpacing.pillButtonHeight,
    paddingHorizontal: todaySpacing.pillButtonPaddingX,
    borderRadius: radius.pill,
    gap: todaySpacing.cardInnerGap,
    flexShrink: 0,
  },
  actionLabel: {
    ...todayTypography.pillButton,
    fontFamily: todayFontFamily.semiBold,
  },
});
