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
 * Input teks pill: latar kartu, teks utama, placeholder abu.
 * Fokus memakai warna tinta agar tetap terlihat tanpa border tebal.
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
};

export function TextField({ invalid, accessibilityLabel, ...props }: Props) {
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
        styles.input,
        {
          backgroundColor: today.card,
          borderColor: invalid ? colors.overdue.text : focused ? today.textPrimary : 'transparent',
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
});
