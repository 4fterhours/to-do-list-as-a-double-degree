import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listCourses } from '../db/courses';
import { createTask, deleteTask, getTaskById, updateTask } from '../db/tasks';
import { useFocusQuery } from '../hooks/useFocusQuery';
import { todayFontFamily, todaySpacing, todayTypography } from '../lib/tokens';
import {
  hasErrors,
  validateTaskForm,
  type TaskFormErrors,
} from '../lib/validation';
import { useTheme } from '../theme/useTheme';
import { ButtonRow, DangerButton, PrimaryButton } from './Buttons';
import { ConfirmDialog } from './ConfirmDialog';
import { DateField, TimeField } from './DateTimeField';
import { FormCard, FormRow } from './FormCard';
import { ScreenHeader } from './ScreenHeader';
import { SelectRow } from './SelectSheet';
import { TextField } from './TextField';

export function TaskFormScreen({ taskId }: { taskId: number | null }) {
  if (taskId === null) {
    return <TaskForm taskId={null} initial={null} courses={null} />;
  }
  return <EditTaskForm taskId={taskId} />;
}

function EditTaskForm({ taskId }: { taskId: number }) {
  const { colors } = useTheme();
  const today = colors.today;
  const { state, reload } = useFocusQuery(async (db) => {
    const [task, courses] = await Promise.all([getTaskById(db, taskId), listCourses(db)]);
    return { task, courses };
  });

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Ubah tugas" />
          <Text style={[styles.hint, { color: today.textMuted }]}>Memuat tugas…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Ubah tugas" />
          <Text style={[styles.errorText, { color: today.textPrimary }]}>
            Tugas belum dapat dimuat
          </Text>
          <Text style={[styles.hint, { color: today.textMuted }]}>{state.message}</Text>
          <ButtonRow>
            <PrimaryButton label="Coba lagi" onPress={reload} />
          </ButtonRow>
        </View>
      </SafeAreaView>
    );
  }

  if (!state.data.task) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Ubah tugas" />
          <Text style={[styles.errorText, { color: today.textPrimary }]}>
            Tugas tidak ditemukan.
          </Text>
          <Text style={[styles.hint, { color: today.textMuted }]}>
            Mungkin sudah dihapus. Kembali untuk melihat daftar terbaru.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <TaskForm taskId={taskId} initial={state.data.task} courses={state.data.courses} />
  );
}

function TaskForm({
  taskId,
  initial,
  courses,
}: {
  taskId: number | null;
  initial: {
    title: string;
    deadlineAt: number;
    courseId: number | null;
  } | null;
  courses: { id: number; name: string }[] | null;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const db = useSQLiteContext();
  const router = useRouter();

  const coursesQuery = useFocusQuery(listCourses);
  const availableCourses =
    courses ??
    (coursesQuery.state.status === 'ready' ? coursesQuery.state.data : []);

  const initialDeadline = initial ? new Date(initial.deadlineAt) : defaultDeadline();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [deadline, setDeadline] = useState<Date>(initialDeadline);
  const [courseId, setCourseId] = useState<number | null>(initial?.courseId ?? null);

  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const [fieldY, setFieldY] = useState<Partial<Record<keyof TaskFormErrors, number>>>({});

  const recordFieldY = (key: keyof TaskFormErrors, y: number) => {
    setFieldY((current) => (current[key] === y ? current : { ...current, [key]: y }));
  };

  const courseOptions = [
    { value: null, label: 'Tanpa mata kuliah' },
    ...availableCourses.map((course) => ({
      value: String(course.id),
      label: course.name,
    })),
  ];

  const selectedCourse =
    courseId === null
      ? null
      : availableCourses.find((course) => course.id === courseId) ?? null;

  const handleSubmit = async () => {
    const nextErrors = validateTaskForm({ title, deadlineAt: deadline.getTime() });
    setErrors(nextErrors);
    setSubmitError(null);

    if (hasErrors(nextErrors)) {
      const order: (keyof TaskFormErrors)[] = ['title', 'deadlineAt'];
      const firstKey = order.find((key) => nextErrors[key]);
      const y = firstKey ? fieldY[firstKey] : undefined;
      if (y !== undefined) {
        requestAnimationFrame(() => {
          scrollRef.current?.scrollTo({ y: Math.max(0, y - todaySpacing.cardPadding), animated: true });
        });
      }
      return;
    }

    setSaving(true);
    try {
      const input = { title: title.trim(), deadlineAt: deadline.getTime(), courseId };

      if (taskId === null) {
        await createTask(db, input);
      } else {
        await updateTask(db, taskId, input);
      }

      router.back();
    } catch (error) {
      console.error('[tugas] Gagal menyimpan tugas:', error);
      setSubmitError(error instanceof Error ? error.message : 'Tugas gagal disimpan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (taskId === null) return;

    setDeleting(true);
    setSubmitError(null);
    try {
      await deleteTask(db, taskId);
      setConfirmVisible(false);
      router.back();
    } catch (error) {
      console.error('[tugas] Gagal menghapus tugas:', error);
      setSubmitError(error instanceof Error ? error.message : 'Tugas gagal dihapus. Coba lagi.');
      setConfirmVisible(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: today.background }]}
      edges={['top', 'bottom']}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title={taskId === null ? 'Tambah tugas' : 'Ubah tugas'}
            subtitle="Deadline memakai waktu lokal perangkat"
          />

          <View style={styles.form}>
            <FormCard>
              <FormRow
                label="Judul tugas"
                error={errors.title}
                onLayout={(event) => recordFieldY('title', event.nativeEvent.layout.y)}
              >
                <TextField
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Misalnya Analisis Putusan Pengadilan"
                  maxLength={140}
                  autoCapitalize="sentences"
                  invalid={Boolean(errors.title)}
                  accessibilityLabel="Judul tugas"
                  inline
                />
              </FormRow>

              <FormRow
                label="Tanggal deadline"
                error={errors.deadlineAt}
                onLayout={(event) => recordFieldY('deadlineAt', event.nativeEvent.layout.y)}
              >
                <DateField
                  value={deadline}
                  onChange={(next) =>
                    setDeadline(
                      new Date(
                        next.getFullYear(),
                        next.getMonth(),
                        next.getDate(),
                        deadline.getHours(),
                        deadline.getMinutes(),
                        0,
                        0
                      )
                    )
                  }
                  invalid={Boolean(errors.deadlineAt)}
                  accessibilityLabel="Tanggal deadline"
                  inline
                />
              </FormRow>

              <FormRow label="Jam deadline">
                <TimeField
                  value={deadline}
                  onChange={(next) =>
                    setDeadline(
                      new Date(
                        deadline.getFullYear(),
                        deadline.getMonth(),
                        deadline.getDate(),
                        next.getHours(),
                        next.getMinutes(),
                        0,
                        0
                      )
                    )
                  }
                  accessibilityLabel="Jam deadline"
                  inline
                />
              </FormRow>

              <SelectRow
                label="Mata kuliah"
                sheetTitle="Pilih mata kuliah"
                value={selectedCourse?.name ?? 'Tanpa mata kuliah'}
                placeholder="Pilih mata kuliah"
                selected={courseId === null ? null : String(courseId)}
                options={courseOptions}
                onSelect={(value) => setCourseId(value === null ? null : Number(value))}
              />
            </FormCard>

            {submitError ? (
              <Text
                style={[styles.submitError, { color: colors.overdue.text }]}
                accessibilityLiveRegion="polite"
              >
                {submitError}
              </Text>
            ) : null}

            <ButtonRow>
              <PrimaryButton
                label={saving ? 'Menyimpan…' : 'Simpan'}
                icon="checkmark"
                onPress={handleSubmit}
                disabled={saving}
              />
              {taskId === null ? null : (
                <DangerButton
                  label="Hapus"
                  icon="trash-outline"
                  onPress={() => setConfirmVisible(true)}
                />
              )}
            </ButtonRow>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmVisible}
        title="Hapus tugas ini?"
        message={`"${title}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus tugas"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmVisible(false)}
      />
    </SafeAreaView>
  );
}

/** Deadline awal untuk tugas baru: hari ini pukul 23.59. */
function defaultDeadline(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 0, 0);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  screenContent: {
    paddingTop: todaySpacing.screenTop,
    paddingHorizontal: todaySpacing.screenX,
    paddingBottom: todaySpacing.screenBottom,
    gap: todaySpacing.sectionGap,
  },
  content: {
    paddingTop: todaySpacing.screenTop,
    paddingHorizontal: todaySpacing.screenX,
    paddingBottom: todaySpacing.screenBottom,
  },
  form: {
    marginTop: todaySpacing.sectionGap,
    gap: todaySpacing.sectionGap,
  },
  hint: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
  },
  errorText: {
    ...todayTypography.errorTitle,
    fontFamily: todayFontFamily.semiBold,
  },
  submitError: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
  },
});
