import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontFamily, geometry, radius, spacing, typography } from '../lib/tokens';
import { useTheme } from '../theme/useTheme';

/**
 * Deretan pilihan berbentuk chip (hari dalam minggu, mata kuliah).
 * Pilihan membungkus ke baris berikutnya agar semua opsi terlihat tanpa
 * geser horizontal tersembunyi. Tinggi chip mengikuti touchTarget 48 dp;
 * pilihan aktif ditandai warna `accent` + accessibilityState selected, dan
 * state pressed memberi umpan balik visual tanpa menggeser layout.
 */

export type ChipOption = {
  value: string;
  label: string;
};

type Props = {
  options: readonly ChipOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  /** Bila true, ketuk chip yang aktif membatalkan pilihan. */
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
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isSelected
                  ? colors.accent
                  : pressed
                    ? colors.surfaceSubtle
                    : colors.surface,
                borderColor: isSelected ? colors.accent : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                // Teks pada latar accent memakai warna permukaan agar kontras.
                { color: isSelected ? colors.background : colors.text.primary },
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
    gap: spacing.xs,
  },
  chip: {
    minHeight: geometry.touchTarget,
    justifyContent: 'center',
    maxWidth: '100%',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: geometry.borderWidth,
  },
  label: {
    ...typography.caption,
    fontFamily,
    flexShrink: 1,
  },
});
