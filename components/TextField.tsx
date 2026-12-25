import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';

/**
 * Input teks: varian pill untuk field berdiri sendiri, dan inline untuk
 * baris form (nilai di kanan, tanpa kotak).
 */

type Props = Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'placeholder'
  | 'keyboardType'
  | 'maxLength'
  | 'autoCapitalize'
  | 'returnKeyType'
  | 'onSubmitEditing'
  | 'autoFocus'
> & {
  invalid?: boolean;
  accessibilityLabel: string;
  inline?: boolean;
};

export function TextField({ invalid, accessibilityLabel, inline = false, ...props }: Props) {
  const { colors } = useTheme();
  const today = colors.today;
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...props}
      accessibilityLabel={accessibilityLabel}
      placeholderTextColor={today.textMuted}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        inline ? styles.inlineInput : styles.input,
        inline
          ? { color: invalid ? colors.overdue.text : today.textPrimary }
          : {
              backgroundColor: today.card,
              borderColor: invalid
                ? colors.overdue.text
                : focused
                  ? today.textPrimary
                  : 'transparent',
              color: today.textPrimary,
            },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    ...todayTypography.input,
    fontFamily: todayFontFamily.medium,
    minHeight: todaySpacing.inputHeight,
    borderWidth: geometry.borderWidth,
    borderRadius: radius.pill,
    paddingHorizontal: todaySpacing.inputPaddingX,
    paddingVertical: todaySpacing.cardInnerGap,
  },
  inlineInput: {
    ...todayTypography.input,
    fontFamily: todayFontFamily.medium,
    flex: 1,
    minWidth: 0,
    textAlign: 'right',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
});
