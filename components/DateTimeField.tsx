import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  geometry,
  radius,
  todayFontFamily,
  todaySheet,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { minutesToClock } from '../lib/time';
import { useTheme } from '../theme/useTheme';
import { BottomSheet } from './BottomSheet';
import { PrimaryButton } from './Buttons';
import { PressableScale } from './Motion';
import { TextField } from './TextField';

/**
 * Pemilih tanggal & waktu native berupa bottom sheet (kalender & dua kolom
 * jam), dengan tampilan pill yang sama seperti TextField. Web memakai input
 * teks format tetap.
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
    <PressableScale
      onPress={onPress}
      pressedOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}: ${valueText}`}
      style={[
        inline ? styles.inlineShell : styles.shell,
        {
          backgroundColor: inline ? 'transparent' : today.card,
          borderColor: invalid ? colors.overdue.text : 'transparent',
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
    </PressableScale>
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
        <BottomSheet visible title={sheetTitle(accessibilityLabel)} onClose={() => setOpen(false)}>
          {(close) => (
            <DateSheetBody
              value={value}
              onApply={(next) => {
                onChange(next);
                close();
              }}
            />
          )}
        </BottomSheet>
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
        <BottomSheet visible title={sheetTitle(accessibilityLabel)} onClose={() => setOpen(false)}>
          {(close) => (
            <TimeSheetBody
              value={value}
              onApply={(next) => {
                onChange(next);
                close();
              }}
            />
          )}
        </BottomSheet>
      ) : null}
    </View>
  );
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const SHORT_WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

const FULL_WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

const HOURS = Array.from({ length: 24 }, (_, index) => index);
const MINUTES = Array.from({ length: 60 }, (_, index) => index);

const TIME_VISIBLE_ROWS = 5;

function sheetTitle(label: string): string {
  return `Pilih ${label.toLowerCase()}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Minggu mulai Senin; minimal 5 baris agar tinggi kalender tidak melompat drastis. */
function buildMonthWeeks(year: number, month: number): (number | null)[][] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0 || cells.length < 35) {
    cells.push(null);
  }
  const weeks: (number | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }
  return weeks;
}

function DateSheetBody({
  value,
  onApply,
}: {
  value: Date;
  onApply: (next: Date) => void;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const todayDate = new Date();
  const [selected, setSelected] = useState(() => new Date(value.getTime()));
  const [viewMonth, setViewMonth] = useState(
    () => new Date(value.getFullYear(), value.getMonth(), 1, 12)
  );
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const weeks = buildMonthWeeks(year, month);

  const moveMonth = (delta: number) => {
    setViewMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1, 12));
  };

  return (
    <>
      <ScrollView style={styles.calendarScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.calendarHeader}>
          <PressableScale
            onPress={() => moveMonth(-1)}
            pressedOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Bulan sebelumnya"
            style={[styles.monthButton, { backgroundColor: today.background }]}
          >
            <Ionicons name="chevron-back" size={geometry.icon} color={today.textPrimary} />
          </PressableScale>
          <Text
            accessibilityRole="header"
            style={[styles.monthTitle, { color: today.textPrimary }]}
          >
            {`${MONTH_NAMES[month]} ${year}`}
          </Text>
          <PressableScale
            onPress={() => moveMonth(1)}
            pressedOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Bulan berikutnya"
            style={[styles.monthButton, { backgroundColor: today.background }]}
          >
            <Ionicons name="chevron-forward" size={geometry.icon} color={today.textPrimary} />
          </PressableScale>
        </View>

        <View style={styles.weekdayRow}>
          {SHORT_WEEKDAYS.map((label) => (
            <Text
              key={label}
              style={[styles.weekdayLabel, { color: today.textMuted }]}
            >
              {label}
            </Text>
          ))}
        </View>

        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((day, dayIndex) => {
              if (day === null) {
                return <View key={`blank-${dayIndex}`} style={styles.dayCell} />;
              }
              const date = new Date(year, month, day, 12);
              const isSelected = isSameDay(date, selected);
              const isToday = isSameDay(date, todayDate);
              const dateLabel = `${FULL_WEEKDAYS[date.getDay()]}, ${day} ${MONTH_NAMES[month]} ${year}${
                isToday ? ', hari ini' : ''
              }`;

              return (
                <PressableScale
                  key={day}
                  onPress={() =>
                    setSelected(
                      new Date(year, month, day, value.getHours(), value.getMinutes(), 0, 0)
                    )
                  }
                  pressedOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={dateLabel}
                  accessibilityState={{ selected: isSelected }}
                  style={styles.dayCell}
                >
                  <View
                    style={[
                      styles.dayCircle,
                      {
                        backgroundColor: isSelected ? today.buttonBackground : 'transparent',
                        borderColor: isSelected
                          ? 'transparent'
                          : isToday
                            ? today.textPrimary
                            : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: isSelected ? today.buttonIcon : today.textPrimary,
                          fontFamily:
                            isSelected || isToday
                              ? todayFontFamily.semiBold
                              : todayFontFamily.medium,
                        },
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <View style={styles.pickerFooter}>
        <PrimaryButton label="Selesai" onPress={() => onApply(selected)} />
      </View>
    </>
  );
}

function TimeColumn({
  label,
  values,
  selected,
  rowHeight,
  rowStride,
  onSelect,
}: {
  label: string;
  values: readonly number[];
  selected: number;
  rowHeight: number;
  rowStride: number;
  onSelect: (next: number) => void;
}) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={styles.timeColumn}>
      <Text style={[styles.timeColumnLabel, { color: today.textMuted }]}>{label}</Text>
      <FlatList
        data={values}
        keyExtractor={(item) => String(item)}
        renderItem={({ item }) => {
          const isSelected = item === selected;
          return (
            <PressableScale
              onPress={() => onSelect(item)}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`${label} ${pad(item)}`}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.timeOption,
                {
                  height: rowHeight,
                  backgroundColor: isSelected ? today.buttonBackground : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.timeOptionText,
                  {
                    color: isSelected ? today.buttonIcon : today.textPrimary,
                    fontFamily: isSelected ? todayFontFamily.semiBold : todayFontFamily.medium,
                  },
                ]}
              >
                {pad(item)}
              </Text>
            </PressableScale>
          );
        }}
        ItemSeparatorComponent={TimeRowGap}
        extraData={selected}
        initialScrollIndex={selected}
        getItemLayout={(_, index) => ({
          length: rowStride,
          offset: rowStride * index,
          index,
        })}
        showsVerticalScrollIndicator={false}
        style={styles.timeList}
      />
    </View>
  );
}

function TimeRowGap() {
  return <View style={styles.timeRowGap} />;
}

function TimeSheetBody({
  value,
  onApply,
}: {
  value: Date;
  onApply: (next: Date) => void;
}) {
  const { fontScale } = useWindowDimensions();
  const [hour, setHour] = useState(() => value.getHours());
  const [minute, setMinute] = useState(() => value.getMinutes());
  const rowHeight = Math.max(
    todaySpacing.sheetOptionMinHeight,
    Math.ceil(todayTypography.scheduleTime.lineHeight * fontScale) + todaySpacing.chipPaddingY * 2
  );
  const rowStride = rowHeight + todaySheet.optionGap;
  const columnsHeight =
    rowHeight * TIME_VISIBLE_ROWS + todaySheet.optionGap * (TIME_VISIBLE_ROWS - 1);

  return (
    <>
      <View style={[styles.timeColumns, { height: columnsHeight }]}>
        <TimeColumn
          label="Jam"
          values={HOURS}
          selected={hour}
          rowHeight={rowHeight}
          rowStride={rowStride}
          onSelect={setHour}
        />
        <TimeColumn
          label="Menit"
          values={MINUTES}
          selected={minute}
          rowHeight={rowHeight}
          rowStride={rowStride}
          onSelect={setMinute}
        />
      </View>
      <View style={styles.pickerFooter}>
        <PrimaryButton
          label="Selesai"
          onPress={() =>
            onApply(
              new Date(
                value.getFullYear(),
                value.getMonth(),
                value.getDate(),
                hour,
                minute,
                0,
                0
              )
            )
          }
        />
      </View>
    </>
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
  calendarScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.cardInnerGap,
    marginBottom: todaySpacing.cardGap,
  },
  monthButton: {
    width: geometry.touchTarget,
    height: geometry.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  monthTitle: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
    flex: 1,
    textAlign: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: todaySpacing.infoGap,
  },
  weekdayLabel: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.medium,
    flex: 1,
    textAlign: 'center',
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    minHeight: geometry.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    minWidth: todaySpacing.chipHeight,
    minHeight: todaySpacing.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: geometry.borderWidth,
    borderRadius: radius.pill,
    paddingHorizontal: todaySpacing.infoGap,
  },
  dayText: {
    ...todayTypography.cardMeta,
  },
  pickerFooter: {
    marginTop: todaySpacing.buttonGap,
  },
  timeColumns: {
    flexDirection: 'row',
    gap: todaySheet.optionGap,
    flexShrink: 1,
  },
  timeColumn: {
    flex: 1,
  },
  timeColumnLabel: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.medium,
    textAlign: 'center',
    marginBottom: todaySpacing.cardInnerGap,
  },
  timeList: {
    flex: 1,
  },
  timeRowGap: {
    height: todaySheet.optionGap,
  },
  timeOption: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: todaySpacing.chipPaddingX,
    borderRadius: radius.pill,
  },
  timeOptionText: {
    ...todayTypography.scheduleTime,
  },
});
