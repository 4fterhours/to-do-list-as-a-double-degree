import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';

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
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        hitSlop={todaySpacing.cardGap}
        style={({ pressed }) => [
          styles.backButton,
          { backgroundColor: today.card, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Ionicons name="chevron-back" size={geometry.icon} color={today.textPrimary} />
      </Pressable>

      <View style={styles.titleColumn}>
        <Text style={[styles.title, { color: today.textPrimary }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: today.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>

      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionAccessibilityLabel ?? actionLabel}
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: today.buttonBackground, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          {actionIcon ? (
            <Ionicons name={actionIcon} size={geometry.iconSmall} color={today.buttonIcon} />
          ) : null}
          <Text style={[styles.actionLabel, { color: today.buttonIcon }]}>{actionLabel}</Text>
        </Pressable>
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
