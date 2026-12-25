import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAllTasks, setTaskCompleted } from '../db/tasks';
import type { Task } from '../db/types';
import { useFocusQuery } from '../hooks/useFocusQuery';
import { breakpoint, fontFamily, geometry, radius, spacing, typography } from '../lib/tokens';
import { formatDeadlineDate, getDeadlineState } from '../lib/time';
import { useTheme } from '../theme/useTheme';
import { ScreenHeader } from './ScreenHeader';
import { StatusLabel } from './StatusLabel';

/**
 * Daftar seluruh tugas: belum selesai (urut deadline) lalu selesai.
 * Menandai selesai / membuka kembali langsung tersimpan ke SQLite.
 */

type Section = {
  title: string;
  data: Task[];
};

export function TasksScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { state, reload } = useFocusQuery(getAllTasks);

  const horizontalPadding = width < breakpoint.compactWidth ? spacing.md : spacing.lg;

  const tasks = state.status === 'ready' ? state.data : [];
  const pending = tasks.filter((task) => !task.isCompleted);
  const completed = tasks.filter((task) => task.isCompleted);

  const sections: Section[] = [
    ...(pending.length > 0 ? [{ title: 'Belum selesai', data: pending }] : []),
    ...(completed.length > 0 ? [{ title: 'Selesai', data: completed }] : []),
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}
    >
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: spacing.xxl,
        }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={RowDivider}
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
          <Text style={[styles.sectionTitle, { color: colors.text.secondary }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => <TaskManageRow task={item} onChanged={reload} />}
        ListEmptyComponent={
          state.status === 'ready' ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
                Belum ada tugas.
              </Text>
              <Text style={[styles.emptyCaption, { color: colors.text.secondary }]}>
                Tambahkan tugas agar muncul di layar Hari Ini sesuai deadlinenya.
              </Text>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

function TaskManageRow({ task, onChanged }: { task: Task; onChanged: () => void }) {
  const { colors } = useTheme();
  const db = useSQLiteContext();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const deadline = getDeadlineState(task.deadlineAt, now);
  const course = task.courseName ?? 'Tugas mandiri';
  const date = formatDeadlineDate(task.deadlineAt, now);
  const statusLabel = task.isCompleted ? 'Selesai' : deadline.label;

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      await setTaskCompleted(db, task.id, !task.isCompleted);
      onChanged();
    } catch (caught) {
      console.error('[tugas] Gagal mengubah status tugas:', caught);
      setError('Status tugas gagal disimpan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => router.push(`/tugas/${task.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`${task.title}, ${course}, ${date}, ${statusLabel}. Ketuk untuk mengubah.`}
        style={({ pressed }) => [
          styles.rowMain,
          { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
        ]}
      >
        <View style={styles.metaRow}>
          <Text style={[styles.courseName, { color: colors.text.secondary }]}>{course}</Text>
          {task.isCompleted ? (
            <StatusLabel tone="complete" label="Selesai" />
          ) : (
            <StatusLabel tone={deadline.tone} label={deadline.label} />
          )}
        </View>

        <Text style={[styles.title, { color: colors.text.primary }]}>{task.title}</Text>

        <View style={styles.dateRow}>
          <Ionicons
            name="calendar-outline"
            size={geometry.iconSmall}
            color={colors.text.secondary}
          />
          <Text style={[styles.meta, { color: colors.text.secondary }]}>{date}</Text>
        </View>
      </Pressable>

      <View style={styles.rowActions}>
        <Pressable
          onPress={toggle}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={
            task.isCompleted ? `Buka kembali ${task.title}` : `Tandai selesai ${task.title}`
          }
          accessibilityState={{ disabled: busy, busy }}
          style={({ pressed }) => [
            styles.toggle,
            {
              borderColor: colors.border,
              backgroundColor: pressed ? colors.surfaceSubtle : 'transparent',
              opacity: busy ? 0.5 : 1,
            },
          ]}
        >
          <Ionicons
            name={task.isCompleted ? 'arrow-undo-outline' : 'checkmark-circle-outline'}
            size={geometry.iconSmall}
            color={colors.accent}
          />
          <Text style={[styles.toggleLabel, { color: colors.text.primary }]}>
            {busy ? 'Menyimpan…' : task.isCompleted ? 'Buka kembali' : 'Tandai selesai'}
          </Text>
        </Pressable>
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

function RowDivider() {
  const { colors } = useTheme();
  return <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />;
}

function ReadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();

  return (
    <View style={styles.errorBox}>
      <Text style={[styles.errorTitle, { color: colors.text.primary }]}>
        Tugas belum dapat dimuat
      </Text>
      <Text style={[styles.emptyCaption, { color: colors.text.secondary }]}>{message}</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Coba lagi memuat tugas"
        style={({ pressed }) => [
          styles.retry,
          {
            borderColor: colors.border,
            backgroundColor: pressed ? colors.surfaceSubtle : 'transparent',
          },
        ]}
      >
        <Text style={[styles.retryText, { color: colors.accent }]}>Coba lagi</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  sectionTitle: {
    ...typography.label,
    fontFamily,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  row: {
    paddingVertical: spacing.xs,
  },
  rowMain: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    marginHorizontal: -spacing.xs,
    borderRadius: radius.small,
  },
  rowDivider: {
    height: geometry.dividerWidth,
    width: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  courseName: {
    ...typography.caption,
    fontFamily,
    flexShrink: 1,
    flexGrow: 1,
  },
  title: {
    ...typography.taskTitle,
    fontFamily,
    marginTop: spacing.xxs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  meta: {
    ...typography.caption,
    fontFamily,
    marginLeft: spacing.xxs,
    flexShrink: 1,
  },
  rowActions: {
    alignItems: 'flex-start',
    paddingHorizontal: spacing.xs,
    marginHorizontal: -spacing.xs,
    paddingBottom: spacing.sm,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: geometry.touchTarget,
    paddingHorizontal: spacing.sm,
    borderWidth: geometry.borderWidth,
    borderRadius: radius.small,
    gap: spacing.xxs,
  },
  toggleLabel: {
    ...typography.caption,
    fontFamily,
  },
  rowError: {
    ...typography.caption,
    fontFamily,
    paddingHorizontal: spacing.xs,
    marginHorizontal: -spacing.xs,
    paddingBottom: spacing.sm,
  },
  empty: {
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    ...typography.bodyStrong,
    fontFamily,
  },
  emptyCaption: {
    ...typography.caption,
    fontFamily,
    marginTop: spacing.xxs,
  },
  errorBox: {
    paddingVertical: spacing.md,
  },
  errorTitle: {
    ...typography.bodyStrong,
    fontFamily,
  },
  retry: {
    alignSelf: 'flex-start',
    minHeight: geometry.touchTarget,
    justifyContent: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: geometry.borderWidth,
    borderRadius: radius.small,
  },
  retryText: {
    ...typography.bodyStrong,
    fontFamily,
  },
});
