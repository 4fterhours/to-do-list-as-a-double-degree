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
};

export function ChipRow({
  options,
  selected,
  onSelect,
  allowDeselect = false,
  accessibilityLabel,
}: Props) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={styles.content} accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(isSelected && allowDeselect ? null : option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
            hitSlop={todaySpacing.chipGap}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isSelected ? today.buttonBackground : today.card,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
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
  chip: {
    minHeight: todaySpacing.chipHeight,
    justifyContent: 'center',
    maxWidth: '100%',
    paddingHorizontal: todaySpacing.chipPaddingHorizontal,
    borderRadius: radius.pill,
  },
  label: {
    ...todayTypography.chip,
    flexShrink: 1,
  },
});
