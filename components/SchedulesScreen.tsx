import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAllSchedules } from '../db/schedules';
import type { Schedule } from '../db/types';
import { useFocusQuery } from '../hooks/useFocusQuery';
import {
  radius,
  tabularNumbers,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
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

export function SchedulesScreen() {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();
  const { state, reload } = useFocusQuery(getAllSchedules);

  const schedules = state.status === 'ready' ? state.data : [];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: today.background }]}
      edges={['top', 'bottom']}
    >
      <FlatList
        data={schedules}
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
            <ReminderStatusCard />
            {state.status === 'error' ? (
              <ReadError message={state.message} onRetry={reload} />
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => {
          const showDayHeader =
            index === 0 || schedules[index - 1].dayOfWeek !== item.dayOfWeek;
          const isLastOfDay =
            index === schedules.length - 1 ||
            schedules[index + 1].dayOfWeek !== item.dayOfWeek;

          return (
            <View>
              {showDayHeader ? (
                <Text style={[styles.dayHeader, { color: today.textPrimary }]}>
                  {WEEK_LABELS[item.dayOfWeek]}
                </Text>
              ) : null}
              <ScheduleCard schedule={item} isLastOfDay={isLastOfDay} />
            </View>
          );
        }}
        ListEmptyComponent={
          state.status === 'ready' ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: today.textPrimary }]}>
                Belum ada jadwal.
              </Text>
              <Text style={[styles.emptyCaption, { color: today.textMuted }]}>
                Tambahkan kelas pertama agar muncul di layar Hari Ini.
              </Text>
            </View>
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
    <Pressable
      onPress={() => router.push(`/jadwal/${schedule.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${schedule.courseName}, ${WEEK_LABELS[schedule.dayOfWeek]}, ${schedule.startTime} sampai ${schedule.endTime}, ${room}. Ketuk untuk mengedit.`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: today.card,
          marginBottom: isLastOfDay ? 0 : todaySpacing.cardGap,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.timeColumn}>
        <Text style={[styles.timeStart, { color: today.textPrimary }]}>
          {schedule.startTime}
        </Text>
        <Text style={[styles.timeEnd, { color: today.textMuted }]}>{schedule.endTime}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.course, { color: today.textPrimary }]}>{schedule.courseName}</Text>
        <Text style={[styles.room, { color: today.textMuted }]}>{room}</Text>
      </View>
    </Pressable>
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
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Coba lagi memuat jadwal"
        style={({ pressed }) => [
          styles.retry,
          { backgroundColor: today.buttonBackground, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={[styles.retryText, { color: today.buttonIcon }]}>Coba lagi</Text>
      </Pressable>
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
  dayHeader: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
    marginTop: todaySpacing.sectionGap,
    marginBottom: todaySpacing.cardGap,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.scheduleGap,
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
  },
  timeColumn: {
    width: todaySpacing.scheduleColumn,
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
  empty: {
    marginTop: todaySpacing.sectionGap,
  },
  emptyTitle: {
    ...todayTypography.emptyTitle,
    fontFamily: todayFontFamily.semiBold,
  },
  emptyCaption: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
    marginTop: todaySpacing.infoGap,
  },
  errorBox: {
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    marginTop: todaySpacing.sectionGap,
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
