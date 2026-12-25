import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  geometry,
  overlay,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { FormRow } from './FormCard';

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
  const closeSheet = () => {
    Keyboard.dismiss();
    setOpen(false);
  };
  const footerContent = typeof footer === 'function' ? footer(closeSheet) : footer;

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

      <BottomSheet visible={open} title={sheetTitle} onClose={closeSheet}>
        <ScrollView
          style={styles.optionsScroll}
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
                closeSheet();
              }}
            />
          ))}
        </ScrollView>
        {footerContent}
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
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.option, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Text
        style={[
          styles.optionLabel,
          { color: today.textPrimary, fontFamily: selected ? todayFontFamily.semiBold : todayFontFamily.medium },
        ]}
      >
        {label}
      </Text>
      {selected ? (
        <Ionicons name="checkmark" size={geometry.icon} color={today.textPrimary} />
      ) : null}
    </Pressable>
  );
}

function BottomSheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup pilihan"
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: today.card,
              paddingBottom: Math.max(insets.bottom, todaySpacing.sheetPadding),
            },
          ]}
        >
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: today.textPrimary }]}>{title}</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              hitSlop={todaySpacing.cardGap}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Ionicons name="close" size={geometry.icon} color={today.textMuted} />
            </Pressable>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: overlay.scrim,
  },
  optionsScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  sheet: {
    maxHeight: '80%',
    borderTopLeftRadius: radius.large,
    borderTopRightRadius: radius.large,
    paddingTop: todaySpacing.sheetPadding,
    paddingHorizontal: todaySpacing.sheetPadding,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.cardGap,
    marginBottom: todaySpacing.cardInnerGap,
  },
  sheetTitle: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
    flexShrink: 1,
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
  },
  optionLabel: {
    ...todayTypography.input,
    flexShrink: 1,
  },
});
