import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { minutesToClock } from '../lib/time';
import { useTheme } from '../theme/useTheme';
import { TextField } from './TextField';

/**
 * Pemilih tanggal & waktu native, dengan tampilan pill yang sama seperti
 * TextField. Web memakai input teks format tetap.
 */

type BaseProps = {
  value: Date;
  onChange: (next: Date) => void;
  invalid?: boolean;
  accessibilityLabel: string;
  inline?: boolean;
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateInput(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatTimeInput(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function parseDateInput(text: string, base: Date): Date | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const candidate = new Date(year, month - 1, day, base.getHours(), base.getMinutes(), 0, 0);

  if (
    candidate.getDate() !== day ||
    candidate.getMonth() !== month - 1 ||
    candidate.getFullYear() !== year
  ) {
    return null;
  }
  return candidate;
}

export function parseTimeInput(text: string, base: Date): Date | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(text.trim());
  if (!match) return null;

  return new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    Number(match[1]),
    Number(match[2]),
    0,
    0
  );
}

function WebErrorText({ message }: { message: string }) {
  const { colors } = useTheme();
  return <Text style={[styles.webError, { color: colors.overdue.text }]}>{message}</Text>;
}

function FieldShell({
  invalid,
  accessibilityLabel,
  valueText,
  onPress,
  icon,
  inline = false,
}: {
  invalid?: boolean;
  accessibilityLabel: string;
  valueText: string;
  onPress: () => void;
  icon: keyof typeof Ionicons.glyphMap;
  inline?: boolean;
}) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}: ${valueText}`}
      style={({ pressed }) => [
        inline ? styles.inlineShell : styles.shell,
        {
          backgroundColor: inline ? 'transparent' : today.card,
          borderColor: invalid ? colors.overdue.text : 'transparent',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          inline ? styles.inlineValue : styles.value,
          { color: invalid ? colors.overdue.text : today.textPrimary },
        ]}
      >
        {valueText}
      </Text>
      <Ionicons
        name={icon}
        size={geometry.iconSmall}
        color={invalid ? colors.overdue.text : today.textMuted}
      />
    </Pressable>
  );
}

export function DateField({ value, onChange, invalid, accessibilityLabel, inline = false }: BaseProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(() => formatDateInput(value));

  if (Platform.OS === 'web') {
    return (
      <View>
        <TextField
          value={draft}
          onChangeText={(text) => {
            setDraft(text);
            const parsed = parseDateInput(text, value);
            if (parsed) {
              setError(null);
              onChange(parsed);
            } else {
              setError('Gunakan format DD/MM/YYYY.');
            }
          }}
          placeholder="DD/MM/YYYY"
          invalid={invalid}
          accessibilityLabel={accessibilityLabel}
          onBlur={() => {
            if (!parseDateInput(draft, value)) {
              setDraft(formatDateInput(value));
              setError(null);
            }
          }}
          inline={inline}
        />
        {error ? <WebErrorText message={error} /> : null}
      </View>
    );
  }

  const handleChange = (event: DateTimePickerEvent, next?: Date) => {
    setOpen(false);
    if (event.type === 'set' && next) {
      onChange(next);
    }
  };

  return (
    <View>
      <FieldShell
        invalid={invalid}
        accessibilityLabel={accessibilityLabel}
        valueText={formatDateInput(value)}
        onPress={() => setOpen(true)}
        icon="calendar-outline"
        inline={inline}
      />
      {open ? (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          onChange={handleChange}
          is24Hour
        />
      ) : null}
    </View>
  );
}

export function TimeField({ value, onChange, invalid, accessibilityLabel, inline = false }: BaseProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(() => formatTimeInput(value));

  if (Platform.OS === 'web') {
    return (
      <View>
        <TextField
          value={draft}
          onChangeText={(text) => {
            setDraft(text);
            const parsed = parseTimeInput(text, value);
            if (parsed) {
              setError(null);
              onChange(parsed);
            } else {
              setError('Gunakan format HH:mm (24 jam).');
            }
          }}
          placeholder="HH:mm"
          invalid={invalid}
          accessibilityLabel={accessibilityLabel}
          onBlur={() => {
            if (!parseTimeInput(draft, value)) {
              setDraft(formatTimeInput(value));
              setError(null);
            }
          }}
          inline={inline}
        />
        {error ? <WebErrorText message={error} /> : null}
      </View>
    );
  }

  const handleChange = (event: DateTimePickerEvent, next?: Date) => {
    setOpen(false);
    if (event.type === 'set' && next) {
      onChange(next);
    }
  };

  return (
    <View>
      <FieldShell
        invalid={invalid}
        accessibilityLabel={accessibilityLabel}
        valueText={formatTimeInput(value)}
        onPress={() => setOpen(true)}
        icon="time-outline"
        inline={inline}
      />
      {open ? (
        <DateTimePicker
          value={value}
          mode="time"
          display="default"
          onChange={handleChange}
          is24Hour
        />
      ) : null}
    </View>
  );
}

/** Teks jam untuk ringkasan di form, mis. '10:00'. */
export function toClockText(date: Date): string {
  return minutesToClock(date.getHours() * 60 + date.getMinutes()).replace('.', ':');
}

const styles = StyleSheet.create({
  shell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: todaySpacing.inputHeight,
    borderWidth: geometry.borderWidth,
    borderRadius: radius.pill,
    paddingHorizontal: todaySpacing.inputPaddingX,
    paddingVertical: todaySpacing.cardInnerGap,
    gap: todaySpacing.cardInnerGap,
  },
  value: {
    ...todayTypography.input,
    fontFamily: todayFontFamily.medium,
    flexShrink: 1,
  },
  inlineShell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    alignSelf: 'stretch',
    minHeight: todaySpacing.formRowMinHeight,
    gap: todaySpacing.cardInnerGap,
  },
  inlineValue: {
    ...todayTypography.input,
    fontFamily: todayFontFamily.medium,
    flexShrink: 1,
    textAlign: 'right',
  },
  webError: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
    marginTop: todaySpacing.infoGap,
  },
});
