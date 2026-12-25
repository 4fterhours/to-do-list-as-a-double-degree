import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAllSchedules } from '../db/schedules';
import type { Schedule } from '../db/types';
import { useFocusQuery } from '../hooks/useFocusQuery';
import { takeRememberedScheduleDay } from '../lib/scheduleDay';
import {
  radius,
  tabularNumbers,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { ChipRow } from './ChipRow';
import { PressableScale, Reveal, useInitialReveal } from './Motion';
import { ReminderStatusCard } from './ReminderStatusCard';
import { ScreenHeader } from './ScreenHeader';

const WEEK_LABELS: Record<number, string> = {
  0: 'Minggu',
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
};

const DAY_OPTIONS = [
  { value: '1', label: 'Sen' },
  { value: '2', label: 'Sel' },
  { value: '3', label: 'Rab' },
  { value: '4', label: 'Kam' },
  { value: '5', label: 'Jum' },
  { value: '6', label: 'Sab' },
  { value: '0', label: 'Min' },
] as const;

export function SchedulesScreen() {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();
  const { state, reload } = useFocusQuery(getAllSchedules);
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDay());
  const { reveal, stop: stopReveal } = useInitialReveal(state.status === 'ready');

  useFocusEffect(
    useCallback(() => {
      const day = takeRememberedScheduleDay();
      if (day !== null) {
        stopReveal();
        setSelectedDay(day);
      }
    }, [stopReveal])
  );

  const schedules = state.status === 'ready' ? state.data : [];
  const daySchedules = schedules
    .filter((schedule) => schedule.dayOfWeek === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id - b.id);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: today.background }]}
      edges={['top', 'bottom']}
    >
      <FlatList
        data={daySchedules}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Jadwal"
              subtitle={
                state.status === 'ready'
                  ? `${schedules.length} jadwal mingguan`
                  : 'Memuat jadwal…'
              }
              actionLabel="Tambah"
              actionIcon="add"
              actionAccessibilityLabel="Tambah jadwal"
              onAction={() => router.push('/jadwal/baru')}
            />
            <View style={styles.dayChips}>
              <ChipRow
                options={DAY_OPTIONS}
                selected={String(selectedDay)}
                onSelect={(value) => {
                  if (value !== null) {
                    stopReveal();
                    setSelectedDay(Number(value));
                  }
                }}
                accessibilityLabel="Pilih hari"
                compact
              />
            </View>
            <ReminderStatusCard />
            {state.status === 'error' ? (
              <ReadError message={state.message} onRetry={reload} />
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <Reveal index={index} animate={reveal}>
            <ScheduleCard schedule={item} isLastOfDay={index === daySchedules.length - 1} />
          </Reveal>
        )}
        ListEmptyComponent={
          state.status === 'ready' ? (
            <Text style={[styles.emptyText, { color: today.textMuted }]}>Tidak ada kelas</Text>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

function ScheduleCard({
  schedule,
  isLastOfDay,
}: {
  schedule: Schedule;
  isLastOfDay: boolean;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();
  const room = schedule.room ?? 'Ruang belum ditentukan';

  return (
    <PressableScale
      onPress={() => router.push(`/jadwal/${schedule.id}`)}
      pressedOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${schedule.courseName}, ${WEEK_LABELS[schedule.dayOfWeek]}, ${schedule.startTime} sampai ${schedule.endTime}, ${room}. Ketuk untuk mengedit.`}
      style={[
        styles.card,
        {
          backgroundColor: today.card,
          marginBottom: isLastOfDay ? 0 : todaySpacing.cardGap,
        },
      ]}
    >
      <View style={styles.timeColumn}>
        <Text style={[styles.timeStart, { color: today.textPrimary }]} numberOfLines={1}>
          {schedule.startTime}
        </Text>
        <Text style={[styles.timeEnd, { color: today.textMuted }]} numberOfLines={1}>
          {schedule.endTime}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.course, { color: today.textPrimary }]}>{schedule.courseName}</Text>
        <Text style={[styles.room, { color: today.textMuted }]}>{room}</Text>
      </View>
    </PressableScale>
  );
}

function ReadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={[styles.errorBox, { backgroundColor: today.card }]}>
      <Text style={[styles.errorTitle, { color: today.textPrimary }]}>
        Jadwal belum dapat dimuat
      </Text>
      <Text style={[styles.errorDetail, { color: today.textMuted }]}>{message}</Text>
      <PressableScale
        onPress={onRetry}
        pressedOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Coba lagi memuat jadwal"
        style={[styles.retry, { backgroundColor: today.buttonBackground }]}
      >
        <Text style={[styles.retryText, { color: today.buttonIcon }]}>Coba lagi</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingTop: todaySpacing.screenTop,
    paddingHorizontal: todaySpacing.screenX,
    paddingBottom: todaySpacing.screenBottom,
  },
  dayChips: {
    marginTop: todaySpacing.cardGap,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.scheduleGap,
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
  },
  timeColumn: {
    minWidth: todaySpacing.scheduleColumn,
    flexShrink: 0,
    gap: todaySpacing.infoGap,
  },
  timeStart: {
    ...todayTypography.scheduleTime,
    ...tabularNumbers,
    fontFamily: todayFontFamily.bold,
  },
  timeEnd: {
    ...todayTypography.caption,
    ...tabularNumbers,
    fontFamily: todayFontFamily.medium,
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: todaySpacing.infoGap,
  },
  course: {
    ...todayTypography.scheduleCourse,
    fontFamily: todayFontFamily.semiBold,
  },
  room: {
    ...todayTypography.scheduleRoom,
    fontFamily: todayFontFamily.regular,
  },
  emptyText: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
  },
  errorBox: {
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    gap: todaySpacing.cardGap,
  },
  errorTitle: {
    ...todayTypography.errorTitle,
    fontFamily: todayFontFamily.semiBold,
  },
  errorDetail: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
  },
  retry: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: todaySpacing.pillButtonHeight,
    paddingHorizontal: todaySpacing.pillButtonPaddingX,
    borderRadius: radius.pill,
  },
  retryText: {
    ...todayTypography.pillButton,
    fontFamily: todayFontFamily.semiBold,
  },
});
