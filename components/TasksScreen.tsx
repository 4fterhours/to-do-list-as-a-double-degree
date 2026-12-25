import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Animated, Easing, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAllTasks, setTaskCompleted } from '../db/tasks';
import type { Task } from '../db/types';
import { useFocusQuery } from '../hooks/useFocusQuery';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { formatDeadlineDate, getDeadlineState } from '../lib/time';
import { useTheme } from '../theme/useTheme';
import { PressableScale, Reveal, animateLayoutChange, useInitialReveal } from './Motion';
import { ScreenHeader } from './ScreenHeader';

type Section = {
  title: string;
  data: Task[];
};

export function TasksScreen() {
  const { colors } = useTheme();
  const today = colors.today;
  const router = useRouter();
  const { state, reload } = useFocusQuery(getAllTasks);
  const [completedOpen, setCompletedOpen] = useState(false);
  const { reveal } = useInitialReveal(state.status === 'ready');

  const tasks = state.status === 'ready' ? state.data : [];
  const pending = tasks.filter((task) => !task.isCompleted);
  const completed = tasks.filter((task) => task.isCompleted);

  const sections: Section[] = pending.length > 0 ? [{ title: 'Belum selesai', data: pending }] : [];

  const handleChanged = (animate: boolean) => {
    reload({ beforeApply: animate ? animateLayoutChange : undefined });
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: today.background }]}
      edges={['top', 'bottom']}
    >
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Tugas"
              subtitle={
                state.status === 'ready'
                  ? `${pending.length} belum selesai · ${completed.length} selesai`
                  : 'Memuat tugas…'
              }
              actionLabel="Tambah"
              actionIcon="add"
              actionAccessibilityLabel="Tambah tugas"
              onAction={() => router.push('/tugas/baru')}
            />
            {state.status === 'error' ? (
              <ReadError message={state.message} onRetry={reload} />
            ) : null}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionTitle, { color: today.textPrimary }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item, index, section }) => (
          <Reveal index={index} animate={reveal}>
            <TaskManageRow
              task={item}
              onChanged={handleChanged}
              isLast={index === section.data.length - 1}
            />
          </Reveal>
        )}
        ListFooterComponent={
          state.status === 'ready' && completed.length > 0 ? (
            <View style={styles.completedBlock}>
              <PressableScale
                onPress={() => setCompletedOpen((open) => !open)}
                pressedOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ expanded: completedOpen }}
                accessibilityLabel={`Selesai (${completed.length})`}
                style={styles.completedToggle}
              >
                <Text style={[styles.completedTitle, { color: today.textPrimary }]}>
                  Selesai ({completed.length})
                </Text>
                <Ionicons
                  name={completedOpen ? 'chevron-up' : 'chevron-down'}
                  size={geometry.icon}
                  color={today.textMuted}
                />
              </PressableScale>

              {completedOpen ? (
                <View style={styles.completedList}>
                  {completed.map((task, index) => (
                    <TaskManageRow
                      key={task.id}
                      task={task}
                      onChanged={handleChanged}
                      isLast={index === completed.length - 1}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          state.status === 'ready' && tasks.length === 0 ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: today.textPrimary }]}>
                Belum ada tugas.
              </Text>
              <Text style={[styles.emptyCaption, { color: today.textMuted }]}>
                Tambahkan tugas agar muncul di layar Hari Ini sesuai deadlinenya.
              </Text>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

function TaskManageRow({
  task,
  onChanged,
  isLast,
}: {
  task: Task;
  onChanged: (animate: boolean) => void;
  isLast: boolean;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const db = useSQLiteContext();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [checkboxScale] = useState(() => new Animated.Value(1));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const completed = optimistic ?? task.isCompleted;

  const now = new Date();
  const deadline = getDeadlineState(task.deadlineAt, now);
  const course = task.courseName ?? 'Tugas mandiri';
  const date = formatDeadlineDate(task.deadlineAt, now);
  const statusLabel = completed ? 'Selesai' : deadline.label;
  const deadlineColors = deadline.tone === 'overdue' ? colors.overdue : colors.deadline;

  const popCheckbox = () => {
    if (task.isCompleted || reduced !== false) return;
    checkboxScale.stopAnimation();
    Animated.sequence([
      Animated.timing(checkboxScale, {
        toValue: 1.15,
        duration: 90,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(checkboxScale, {
        toValue: 1,
        speed: 18,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const toggle = async () => {
    const nextCompleted = !task.isCompleted;
    popCheckbox();
    setBusy(true);
    setError(null);
    setOptimistic(nextCompleted);
    try {
      await setTaskCompleted(db, task.id, nextCompleted);
      onChanged(reduced === false);
    } catch (caught) {
      console.error('[tugas] Gagal mengubah status tugas:', caught);
      setOptimistic(null);
      setError('Status tugas gagal disimpan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.row, { marginBottom: isLast ? 0 : todaySpacing.cardGap }]}>
      <View style={[styles.card, { backgroundColor: today.card }]}>
        <Animated.View style={{ transform: [{ scale: checkboxScale }] }}>
          <PressableScale
            onPress={toggle}
            disabled={busy}
            pressedOpacity={0.7}
            disabledOpacity={0.5}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: completed, disabled: busy, busy }}
            accessibilityLabel={
              completed ? `Buka kembali ${task.title}` : `Tandai selesai ${task.title}`
            }
            hitSlop={todaySpacing.cardGap}
            style={[
              styles.checkbox,
              {
                backgroundColor: completed ? today.textMuted : today.background,
                borderColor: today.textMuted,
              },
            ]}
          >
            {completed ? (
              <Ionicons name="checkmark" size={geometry.iconSmall} color={today.card} />
            ) : null}
          </PressableScale>
        </Animated.View>

        <PressableScale
          onPress={() => router.push(`/tugas/${task.id}`)}
          pressedOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`${task.title}, ${course}, ${date}, ${statusLabel}. Ketuk untuk mengubah.`}
          style={styles.main}
        >
          <View style={styles.info}>
            <Text
              style={[
                styles.title,
                {
                  color: completed ? today.textMuted : today.textPrimary,
                  textDecorationLine: completed ? 'line-through' : 'none',
                },
              ]}
            >
              {task.title}
            </Text>
            <Text style={[styles.course, { color: today.textMuted }]}>{course}</Text>
          </View>

          {completed ? (
            <Text style={[styles.deadlineText, { color: today.textMuted }]}>Selesai</Text>
          ) : deadline.tone === 'info' ? (
            <Text style={[styles.deadlineText, { color: today.textMuted }]}>
              {deadline.label}
            </Text>
          ) : (
            <View style={[styles.chip, { backgroundColor: deadlineColors.background }]}>
              <Text style={[styles.chipText, { color: deadlineColors.text }]}>
                {deadline.label}
              </Text>
            </View>
          )}
        </PressableScale>
      </View>

      {error ? (
        <Text
          style={[styles.rowError, { color: colors.overdue.text }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function ReadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <View style={[styles.errorBox, { backgroundColor: today.card }]}>
      <Text style={[styles.errorTitle, { color: today.textPrimary }]}>
        Tugas belum dapat dimuat
      </Text>
      <Text style={[styles.emptyCaption, { color: today.textMuted }]}>{message}</Text>
      <PressableScale
        onPress={onRetry}
        pressedOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Coba lagi memuat tugas"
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
  sectionTitle: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
    marginTop: todaySpacing.sectionGap,
    marginBottom: todaySpacing.cardGap,
  },
  completedBlock: {
    marginTop: todaySpacing.sectionGap,
  },
  completedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.cardGap,
    minHeight: geometry.touchTarget,
  },
  completedTitle: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
  },
  completedList: {
    marginTop: todaySpacing.cardGap,
  },
  row: {
    marginBottom: todaySpacing.cardGap,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.rowGap,
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
  },
  checkbox: {
    width: todaySpacing.checkboxSize,
    height: todaySpacing.checkboxSize,
    borderWidth: geometry.borderWidth,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  main: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.cardGap,
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: todaySpacing.infoGap,
  },
  title: {
    ...todayTypography.taskTitle,
    fontFamily: todayFontFamily.semiBold,
  },
  course: {
    ...todayTypography.taskCourse,
    fontFamily: todayFontFamily.regular,
  },
  chip: {
    borderRadius: radius.pill,
    paddingVertical: todaySpacing.chipPaddingY,
    paddingHorizontal: todaySpacing.chipPaddingX,
    flexShrink: 0,
  },
  chipText: {
    ...todayTypography.deadlineChip,
    fontFamily: todayFontFamily.semiBold,
  },
  deadlineText: {
    ...todayTypography.deadlineText,
    fontFamily: todayFontFamily.medium,
    flexShrink: 0,
  },
  rowError: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
    marginTop: todaySpacing.infoGap,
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
