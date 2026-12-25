import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Schedule } from '../db/types';
import { useTodayData } from '../hooks/useTodayData';
import {
  geometry,
  radius,
  tabularNumbers,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { formatLongDate, getClassTiming, getRemainingClasses } from '../lib/time';
import { useTheme } from '../theme/useTheme';
import { PressableScale, Reveal, useInitialReveal } from './Motion';
import { NextClassCard } from './NextClassCard';
import { TaskRow } from './TaskRow';

/**
 * Layar Hari Ini mengikuti design/app.html: tanggal + tombol tambah tugas,
 * headline, kartu hitam kelas, daftar kelas berikutnya, lalu daftar tugas.
 */
export function TodayScreen() {
  const { colors } = useTheme();
  const today = colors.today;
  const { now, state, reload } = useTodayData();
  const { reveal } = useInitialReveal(state.status === 'ready');

  const contentStyle = {
    paddingTop: todaySpacing.screenTop,
    paddingHorizontal: todaySpacing.screenX,
    paddingBottom: todaySpacing.screenBottom,
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]} edges={['top', 'bottom']}>
      <FlatList
        data={state.status === 'ready' ? state.data.tasks : []}
        keyExtractor={(task) => String(task.id)}
        renderItem={({ item, index }) => (
          <Reveal index={index} animate={reveal}>
            <TaskRow task={item} now={now} />
          </Reveal>
        )}
        contentContainerStyle={contentStyle}
        ListHeaderComponent={
          <TodayHeader now={now} showTaskSection={state.status === 'ready'}>
            {state.status === 'ready' ? (
              <ReadyContent schedules={state.data.schedules} now={now} reveal={reveal} />
            ) : null}
            {state.status === 'loading' ? <ContentSkeleton /> : null}
            {state.status === 'error' ? (
              <ReadErrorMessage message={state.message} onRetry={reload} />
            ) : null}
          </TodayHeader>
        }
        ListEmptyComponent={state.status === 'ready' ? <NoTasks /> : undefined}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

function TodayHeader({
  now,
  showTaskSection,
  children,
}: {
  now: Date;
  showTaskSection: boolean;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();

  return (
    <View>
      <View style={styles.headerGroup}>
        <View style={styles.topBar}>
          <Text style={[styles.date, { color: today.textMuted }]}>{formatLongDate(now)}</Text>
          <PressableScale
            onPress={() => router.push('/tugas/baru')}
            pressedOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Tambah tugas"
            style={[styles.addButton, { backgroundColor: today.buttonBackground }]}
          >
            <Ionicons name="add" size={geometry.icon} color={today.buttonIcon} />
          </PressableScale>
        </View>

        <View>
          <Text style={[styles.headlineRegular, { color: today.textPrimary }]}>Kelas</Text>
          <Text style={[styles.headlineBold, { color: today.textPrimary }]}>hari ini</Text>
        </View>
      </View>

      <View style={styles.headerContent}>{children}</View>

      {showTaskSection ? (
        <View style={styles.taskSectionHeader}>
          <SectionHeader title="Tugas" linkLabel="Semua tugas" href="/tugas" />
        </View>
      ) : null}
    </View>
  );
}

function SectionHeader({
  title,
  linkLabel,
  href,
}: {
  title: string;
  linkLabel: string;
  href: '/jadwal' | '/tugas';
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();

  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: today.textPrimary }]}>{title}</Text>
      <PressableScale
        onPress={() => router.push(href)}
        pressedOpacity={0.6}
        accessibilityRole="link"
        accessibilityLabel={linkLabel}
        hitSlop={todaySpacing.cardGap}
      >
        <Text style={[styles.sectionLink, { color: today.textMuted }]}>{linkLabel}</Text>
      </PressableScale>
    </View>
  );
}

function ReadyContent({
  schedules,
  now,
  reveal,
}: {
  schedules: Schedule[];
  now: Date;
  reveal: boolean;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const remaining = getRemainingClasses(schedules, now);
  const ongoing =
    remaining.find((schedule) => getClassTiming(schedule, now).status === 'ongoing') ?? null;
  const nextClass = ongoing ?? remaining[0] ?? null;
  const upcoming = remaining.filter(
    (schedule) =>
      getClassTiming(schedule, now).status === 'upcoming' && schedule.id !== nextClass?.id
  );

  return (
    <View style={styles.sections}>
      <Reveal index={0} animate={reveal}>
        <NextClassCard schedule={nextClass} now={now} />
      </Reveal>

      <View style={styles.section}>
        <SectionHeader title="Berikutnya" linkLabel="Semua jadwal" href="/jadwal" />
        {upcoming.length > 0 ? (
          <View style={styles.cardList}>
            {upcoming.map((schedule, index) => (
              <Reveal key={schedule.id} index={index + 1} animate={reveal}>
                <ScheduleCard schedule={schedule} />
              </Reveal>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyText, { color: today.textMuted }]}>
            {nextClass ? 'Tidak ada kelas berikutnya.' : 'Tidak ada kelas lagi hari ini.'}
          </Text>
        )}
      </View>
    </View>
  );
}

function ScheduleCard({ schedule }: { schedule: Schedule }) {
  const { colors } = useTheme();
  const today = colors.today;
  const room = schedule.room ?? 'Ruang belum ditentukan';

  return (
    <View
      style={[styles.scheduleCard, { backgroundColor: today.card }]}
      accessible
      accessibilityLabel={`${schedule.startTime}, ${schedule.courseName}, ${room}`}
    >
      <Text style={[styles.scheduleTime, { color: today.textPrimary }]} numberOfLines={1}>
        {schedule.startTime}
      </Text>
      <View style={styles.scheduleInfo}>
        <Text style={[styles.scheduleCourse, { color: today.textPrimary }]}>
          {schedule.courseName}
        </Text>
        <Text style={[styles.scheduleRoom, { color: today.textMuted }]}>{room}</Text>
      </View>
    </View>
  );
}

function ContentSkeleton() {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={styles.sections} accessible accessibilityLabel="Memuat jadwal hari ini">
      <View style={[styles.skeletonDarkCard, { backgroundColor: today.darkCard }]}>
        <View style={[styles.skeletonLineShort, { backgroundColor: today.skeletonOnDark }]} />
        <View style={[styles.skeletonLineLong, { backgroundColor: today.skeletonOnDark }]} />
      </View>

      <View style={styles.section}>
        <View style={[styles.skeletonTitle, { backgroundColor: today.skeleton }]} />
        <View style={[styles.skeletonCard, { backgroundColor: today.card }]}>
          <View style={[styles.skeletonLineShort, { backgroundColor: today.skeleton }]} />
          <View style={[styles.skeletonLineMedium, { backgroundColor: today.skeleton }]} />
        </View>
      </View>
    </View>
  );
}

function ReadErrorMessage({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={[styles.errorBox, { backgroundColor: today.card }]}>
      <View style={styles.errorTitleRow}>
        <Ionicons name="alert-circle-outline" size={geometry.icon} color={today.textMuted} />
        <Text style={[styles.errorTitle, { color: today.textPrimary }]}>
          Jadwal belum dapat dimuat
        </Text>
      </View>

      <Text style={[styles.errorDetail, { color: today.textMuted }]}>{message}</Text>

      <PressableScale
        onPress={onRetry}
        pressedOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Coba lagi memuat jadwal"
        style={[styles.retryButton, { backgroundColor: today.buttonBackground }]}
      >
        <Ionicons name="refresh-outline" size={geometry.iconSmall} color={today.buttonIcon} />
        <Text style={[styles.retryText, { color: today.buttonIcon }]}>Coba lagi</Text>
      </PressableScale>
    </View>
  );
}

function NoTasks() {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View
      style={[styles.emptyTasks, { backgroundColor: today.card }]}
      accessible
      accessibilityLabel="Semua tugas sudah beres"
    >
      <Text style={[styles.emptyTasksTitle, { color: today.textPrimary }]}>
        Semua tugas sudah beres.
      </Text>
      <Text style={[styles.emptyTasksCaption, { color: today.textMuted }]}>
        Belum ada tugas yang perlu diselesaikan.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerGroup: {
    gap: todaySpacing.headerGap,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.topBarGap,
  },
  date: {
    ...todayTypography.date,
    fontFamily: todayFontFamily.medium,
  },
  addButton: {
    width: geometry.touchTarget,
    height: geometry.touchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headlineRegular: {
    ...todayTypography.headline,
    fontFamily: todayFontFamily.regular,
  },
  headlineBold: {
    ...todayTypography.headline,
    fontFamily: todayFontFamily.bold,
  },
  headerContent: {
    marginTop: todaySpacing.sectionGap,
  },
  taskSectionHeader: {
    marginTop: todaySpacing.sectionGap,
    marginBottom: todaySpacing.cardGap,
  },
  sections: {
    gap: todaySpacing.sectionGap,
  },
  section: {
    gap: todaySpacing.cardGap,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: todaySpacing.cardGap,
  },
  sectionTitle: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
  },
  sectionLink: {
    ...todayTypography.sectionLink,
    fontFamily: todayFontFamily.medium,
  },
  cardList: {
    gap: todaySpacing.cardGap,
  },
  scheduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.scheduleGap,
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
  },
  scheduleTime: {
    ...todayTypography.scheduleTime,
    ...tabularNumbers,
    fontFamily: todayFontFamily.bold,
    minWidth: todaySpacing.scheduleColumn,
    flexShrink: 0,
  },
  scheduleInfo: {
    flex: 1,
    minWidth: 0,
    gap: todaySpacing.infoGap,
  },
  scheduleCourse: {
    ...todayTypography.scheduleCourse,
    fontFamily: todayFontFamily.semiBold,
  },
  scheduleRoom: {
    ...todayTypography.scheduleRoom,
    fontFamily: todayFontFamily.regular,
  },
  emptyText: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
    paddingVertical: todaySpacing.cardInnerGap,
  },
  skeletonDarkCard: {
    borderRadius: radius.large,
    padding: todaySpacing.darkCardPadding,
    gap: todaySpacing.cardInnerGap,
  },
  skeletonCard: {
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    gap: todaySpacing.cardInnerGap,
  },
  skeletonTitle: {
    width: '35%',
    height: todayTypography.sectionTitle.lineHeight,
    borderRadius: radius.small,
  },
  skeletonLineLong: {
    width: '75%',
    height: todayTypography.cardCourse.lineHeight,
    borderRadius: radius.small,
  },
  skeletonLineMedium: {
    width: '55%',
    height: todayTypography.scheduleCourse.lineHeight,
    borderRadius: radius.small,
  },
  skeletonLineShort: {
    width: '35%',
    height: todayTypography.cardLabel.lineHeight,
    borderRadius: radius.small,
  },
  errorBox: {
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    gap: todaySpacing.cardGap,
  },
  errorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.cardInnerGap,
  },
  errorTitle: {
    ...todayTypography.errorTitle,
    fontFamily: todayFontFamily.semiBold,
    flexShrink: 1,
  },
  errorDetail: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    gap: todaySpacing.cardInnerGap,
    minHeight: todaySpacing.pillButtonHeight,
    paddingHorizontal: todaySpacing.retryPaddingX,
    borderRadius: radius.pill,
  },
  retryText: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.semiBold,
  },
  emptyTasks: {
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    gap: todaySpacing.infoGap,
  },
  emptyTasksTitle: {
    ...todayTypography.emptyTitle,
    fontFamily: todayFontFamily.semiBold,
  },
  emptyTasksCaption: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
  },
});
