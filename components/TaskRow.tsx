import { StyleSheet, Text, View } from 'react-native';

import type { Task } from '../db/types';
import { radius, todayFontFamily, todaySpacing, todayTypography } from '../lib/tokens';
import { getDeadlineState, toSpokenDeadline } from '../lib/time';
import { useTheme } from '../theme/useTheme';

/**
 * Kartu tugas Hari Ini: judul, mata kuliah, dan label deadline di kanan.
 */

type Props = {
  task: Task;
  now: Date;
};

export function TaskRow({ task, now }: Props) {
  const { colors } = useTheme();
  const today = colors.today;
  const deadline = getDeadlineState(task.deadlineAt, now);
  const course = task.courseName ?? 'Tugas mandiri';
  const deadlineColors = deadline.tone === 'overdue' ? colors.overdue : colors.deadline;

  return (
    <View
      style={[styles.card, { backgroundColor: today.card }]}
      accessible
      accessibilityLabel={`${task.title}, ${course}, ${toSpokenDeadline(task.deadlineAt, now)}, ${deadline.label}`}
    >
      <View style={styles.info}>
        <Text style={[styles.title, { color: today.textPrimary }]}>{task.title}</Text>
        <Text style={[styles.course, { color: today.textMuted }]}>{course}</Text>
      </View>

      {deadline.tone === 'info' ? (
        <Text style={[styles.deadlineText, { color: today.textMuted }]}>{deadline.label}</Text>
      ) : (
        <View style={[styles.chip, { backgroundColor: deadlineColors.background }]}>
          <Text style={[styles.chipText, { color: deadlineColors.text }]}>{deadline.label}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.cardGap,
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    marginBottom: todaySpacing.cardGap,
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
});
