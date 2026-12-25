import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';

/**
 * Chip pilihan (hari, mata kuliah): pill, membungkus ke baris berikutnya.
 * Tidak aktif = latar kartu; aktif = latar tinta + teks terang.
 * `compact` membuat satu baris chip sama lebar untuk pemilih hari.
 */

export type ChipOption = {
  value: string;
  label: string;
};

type Props = {
  options: readonly ChipOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  allowDeselect?: boolean;
  accessibilityLabel: string;
  compact?: boolean;
};

export function ChipRow({
  options,
  selected,
  onSelect,
  allowDeselect = false,
  accessibilityLabel,
  compact = false,
}: Props) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View
      style={[styles.content, compact ? styles.contentCompact : null]}
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(isSelected && allowDeselect ? null : option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
            hitSlop={compact ? undefined : todaySpacing.chipGap}
            style={({ pressed }) => [
              styles.chip,
              compact ? styles.chipCompact : null,
              {
                backgroundColor: isSelected ? today.buttonBackground : today.card,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text
              numberOfLines={compact ? 1 : undefined}
              style={[
                compact ? styles.labelCompact : styles.label,
                {
                  color: isSelected ? today.buttonIcon : today.textPrimary,
                  fontFamily: isSelected ? todayFontFamily.semiBold : todayFontFamily.medium,
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: todaySpacing.chipGap,
  },
  contentCompact: {
    flexWrap: 'nowrap',
    alignItems: 'stretch',
    gap: todaySpacing.dayChipGap,
  },
  chip: {
    minHeight: todaySpacing.chipHeight,
    justifyContent: 'center',
    maxWidth: '100%',
    paddingHorizontal: todaySpacing.chipPaddingHorizontal,
    borderRadius: radius.pill,
  },
  chipCompact: {
    flex: 1,
    minWidth: 0,
    minHeight: todaySpacing.dayChipHeight,
    paddingHorizontal: todaySpacing.dayChipPaddingX,
    alignItems: 'center',
  },
  label: {
    ...todayTypography.chip,
    flexShrink: 1,
  },
  labelCompact: {
    ...todayTypography.dayChip,
    textAlign: 'center',
  },
});
