import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import {
  geometry,
  todayFontFamily,
  todaySheet,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { BottomSheet } from './BottomSheet';
import { FormRow } from './FormCard';
import { PressableScale } from './Motion';

export type SheetOption = {
  value: string | null;
  label: string;
};

type SelectRowProps = {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  onLayout?: (event: LayoutChangeEvent) => void;
  selected: string | null;
  options: readonly SheetOption[];
  onSelect: (value: string | null) => void;
  sheetTitle: string;
  footer?: ReactNode | ((close: () => void) => ReactNode);
};

/** Baris pilihan: nilai + panah, membuka bottom sheet yang terpilih bercentang. */
export function SelectRow({
  label,
  value,
  placeholder = 'Pilih',
  error,
  hint,
  onLayout,
  selected,
  options,
  onSelect,
  sheetTitle,
  footer,
}: SelectRowProps) {
  const { colors } = useTheme();
  const today = colors.today;
  const [open, setOpen] = useState(false);
  const hasValue = value.length > 0;

  return (
    <>
      <FormRow
        label={label}
        error={error}
        hint={hint}
        onLayout={onLayout}
        onPress={() => setOpen(true)}
        accessibilityLabel={`${label}: ${hasValue ? value : placeholder}`}
      >
        <View style={styles.trigger}>
          <Text
            numberOfLines={1}
            style={[styles.triggerText, { color: hasValue ? today.textPrimary : today.textMuted }]}
          >
            {hasValue ? value : placeholder}
          </Text>
          <Ionicons name="chevron-down" size={geometry.iconSmall} color={today.textMuted} />
        </View>
      </FormRow>

      <BottomSheet visible={open} title={sheetTitle} onClose={() => setOpen(false)}>
        {(close) => (
          <>
            <ScrollView
              style={styles.optionsScroll}
              contentContainerStyle={styles.optionsContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {options.map((option) => (
                <SheetOptionRow
                  key={option.value ?? 'none'}
                  label={option.label}
                  selected={option.value === selected}
                  onPress={() => {
                    onSelect(option.value);
                    close();
                  }}
                />
              ))}
            </ScrollView>
            {footer ? (
              <View style={styles.footer}>{typeof footer === 'function' ? footer(close) : footer}</View>
            ) : null}
          </>
        )}
      </BottomSheet>
    </>
  );
}

/** Baris opsi di dalam bottom sheet, dengan centang bila terpilih. */
export function SheetOptionRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <PressableScale
      onPress={onPress}
      pressedOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={[
        styles.option,
        { backgroundColor: selected ? today.buttonBackground : today.background },
      ]}
    >
      <Text
        style={[
          styles.optionLabel,
          {
            color: selected ? today.buttonIcon : today.textPrimary,
            fontFamily: selected ? todayFontFamily.semiBold : todayFontFamily.medium,
          },
        ]}
      >
        {label}
      </Text>
      {selected ? (
        <Ionicons name="checkmark" size={geometry.icon} color={today.buttonIcon} />
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  optionsScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  optionsContent: {
    gap: todaySheet.optionGap,
  },
  footer: {
    marginTop: todaySheet.optionGap,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
    gap: todaySpacing.cardInnerGap,
  },
  triggerText: {
    ...todayTypography.input,
    fontFamily: todayFontFamily.medium,
    flexShrink: 1,
    textAlign: 'right',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: todaySpacing.sheetOptionMinHeight,
    gap: todaySpacing.cardGap,
    borderRadius: todaySheet.optionRadius,
    paddingHorizontal: todaySpacing.cardPadding,
    paddingVertical: todaySpacing.chipPaddingY,
  },
  optionLabel: {
    ...todayTypography.input,
    flexShrink: 1,
  },
});
