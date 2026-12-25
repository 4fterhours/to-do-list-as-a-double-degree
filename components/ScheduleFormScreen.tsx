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
import {
  createSchedule,
  deleteSchedule,
  getScheduleById,
  updateSchedule,
} from '../db/schedules';
import type { Course } from '../db/types';
import { useFocusQuery } from '../hooks/useFocusQuery';
import { requestReminderSync } from '../lib/notificationSync';
import { rememberScheduleDay } from '../lib/scheduleDay';
import { todayFontFamily, todaySpacing, todayTypography } from '../lib/tokens';
import { clockToMinutes } from '../lib/time';
import {
  DEFAULT_REMINDER_MINUTES,
  hasErrors,
  normalizeRoom,
  validateScheduleForm,
  type ScheduleFormErrors,
  type ScheduleFormValues,
} from '../lib/validation';
import { useTheme } from '../theme/useTheme';
import { ButtonRow, DangerButton, PrimaryButton } from './Buttons';
import { ConfirmDialog } from './ConfirmDialog';
import { TimeField, formatTimeInput, parseTimeInput } from './DateTimeField';
import { FormCard, FormRow } from './FormCard';
import { ScreenHeader } from './ScreenHeader';
import { SelectRow, SheetOptionRow } from './SelectSheet';
import { TextField } from './TextField';

const DAY_OPTIONS = [
  { value: '1', label: 'Senin' },
  { value: '2', label: 'Selasa' },
  { value: '3', label: 'Rabu' },
  { value: '4', label: 'Kamis' },
  { value: '5', label: 'Jumat' },
  { value: '6', label: 'Sabtu' },
  { value: '0', label: 'Minggu' },
] as const;

const REMINDER_PRESETS = [5, 10, 15, 30, 60] as const;

type Props = {
  scheduleId: number | null;
};

type ScheduleFormInitial = {
  courseName: string;
  courseId: number | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string | null;
  reminderMinutes: number;
};

function defaultTimes(): { start: Date; end: Date } {
  const base = new Date();
  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 8, 0, 0, 0);
  const end = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 9, 40, 0, 0);
  return { start, end };
}

export function ScheduleFormScreen({ scheduleId }: Props) {
  if (scheduleId !== null) {
    return <EditScheduleForm scheduleId={scheduleId} />;
  }
  return <NewScheduleForm />;
}

function NewScheduleForm() {
  const { colors } = useTheme();
  const today = colors.today;
  const { state, reload } = useFocusQuery(listCourses);

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Tambah jadwal" />
          <Text style={[styles.loadingText, { color: today.textMuted }]}>
            Memuat mata kuliah…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Tambah jadwal" />
          <Text style={[styles.errorText, { color: today.textPrimary }]}>
            Mata kuliah belum dapat dimuat
          </Text>
          <Text style={[styles.loadingText, { color: today.textMuted }]}>
            {state.message}
          </Text>
          <ButtonRow>
            <PrimaryButton label="Coba lagi" onPress={reload} />
          </ButtonRow>
        </View>
      </SafeAreaView>
    );
  }

  return <ScheduleForm scheduleId={null} initial={null} courses={state.data} />;
}

function EditScheduleForm({ scheduleId }: { scheduleId: number }) {
  const { colors } = useTheme();
  const today = colors.today;
  const { state, reload } = useFocusQuery(async (db) => {
    const [schedule, courses] = await Promise.all([
      getScheduleById(db, scheduleId),
      listCourses(db),
    ]);
    return { schedule, courses };
  });

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Ubah jadwal" />
          <Text style={[styles.loadingText, { color: today.textMuted }]}>Memuat jadwal…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Ubah jadwal" />
          <Text style={[styles.errorText, { color: today.textPrimary }]}>
            Jadwal belum dapat dimuat
          </Text>
          <Text style={[styles.loadingText, { color: today.textMuted }]}>
            {state.message}
          </Text>
          <ButtonRow>
            <PrimaryButton label="Coba lagi" onPress={reload} />
          </ButtonRow>
        </View>
      </SafeAreaView>
    );
  }

  if (!state.data.schedule) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: today.background }]}>
        <View style={styles.screenContent}>
          <ScreenHeader title="Ubah jadwal" />
          <Text style={[styles.errorText, { color: today.textPrimary }]}>
            Jadwal tidak ditemukan.
          </Text>
          <Text style={[styles.loadingText, { color: today.textMuted }]}>
            Mungkin sudah dihapus. Kembali untuk melihat daftar terbaru.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <ScheduleForm
      scheduleId={scheduleId}
      initial={state.data.schedule}
      courses={state.data.courses}
    />
  );
}

function ScheduleForm({
  scheduleId,
  initial,
  courses,
}: {
  scheduleId: number | null;
  initial: ScheduleFormInitial | null;
  courses: Course[];
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const db = useSQLiteContext();
  const router = useRouter();

  const fallbackTimes = defaultTimes();

  const [isNewCourse, setIsNewCourse] = useState(
    () => initial === null || initial.courseId === null
  );
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(
    initial?.courseId ?? null
  );
  const [newCourseName, setNewCourseName] = useState(
    initial !== null && initial.courseId === null ? initial.courseName : ''
  );

  const [dayOfWeek, setDayOfWeek] = useState<number>(initial?.dayOfWeek ?? new Date().getDay());
  const [startDate, setStartDate] = useState<Date>(() =>
    initial ? (parseTimeInput(initial.startTime, new Date()) ?? fallbackTimes.start) : fallbackTimes.start
  );
  const [endDate, setEndDate] = useState<Date>(() =>
    initial ? (parseTimeInput(initial.endTime, new Date()) ?? fallbackTimes.end) : fallbackTimes.end
  );
  const [room, setRoom] = useState(initial?.room ?? '');
  const [reminder, setReminder] = useState(
    String(initial?.reminderMinutes ?? DEFAULT_REMINDER_MINUTES)
  );

  const [errors, setErrors] = useState<ScheduleFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const [fieldY, setFieldY] = useState<Partial<Record<keyof ScheduleFormErrors, number>>>({});

  const recordFieldY = (key: keyof ScheduleFormErrors, y: number) => {
    setFieldY((current) => (current[key] === y ? current : { ...current, [key]: y }));
  };

  const selectedCourse = courses.find((course) => course.id === selectedCourseId) ?? null;
  const effectiveIsNewCourse = isNewCourse || courses.length === 0;
  const courseName = effectiveIsNewCourse ? newCourseName : (selectedCourse?.name ?? '');

  const courseOptions = courses.map((course) => ({
    value: String(course.id),
    label: course.name,
  }));

  const dayLabel = DAY_OPTIONS.find((option) => option.value === String(dayOfWeek))?.label ?? '';

  const reminderValues: number[] = [...REMINDER_PRESETS];
  const reminderTrimmed = reminder.trim();
  const reminderNumber = Number(reminderTrimmed);
  if (
    /^\d+$/.test(reminderTrimmed) &&
    !reminderValues.includes(reminderNumber)
  ) {
    reminderValues.push(reminderNumber);
  }
  reminderValues.sort((a, b) => a - b);
  const reminderOptions = reminderValues.map((value) => ({
    value: String(value),
    label: `${value} menit`,
  }));

  const buildValues = (): ScheduleFormValues => ({
    courseName,
    dayOfWeek,
    startTime: formatTimeInput(startDate),
    endTime: formatTimeInput(endDate),
    room,
    reminderMinutes: reminder,
  });

  const handleSubmit = async () => {
    const values = buildValues();
    const nextErrors = validateScheduleForm(values);
    setErrors(nextErrors);
    setSubmitError(null);

    if (hasErrors(nextErrors)) {
      const order: (keyof ScheduleFormErrors)[] = [
        'courseName',
        'dayOfWeek',
        'startTime',
        'endTime',
        'room',
        'reminderMinutes',
      ];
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
      const input = {
        courseName: values.courseName.trim(),
        dayOfWeek,
        startTime: values.startTime,
        endTime: values.endTime,
        room: normalizeRoom(values.room),
        reminderMinutes: Number(values.reminderMinutes.trim()),
      };

      if (scheduleId === null) {
        await createSchedule(db, input);
      } else {
        await updateSchedule(db, scheduleId, input);
      }

      requestReminderSync(db);
      rememberScheduleDay(input.dayOfWeek);
      router.back();
    } catch (error) {
      console.error('[jadwal] Gagal menyimpan jadwal:', error);
      setSubmitError(
        error instanceof Error ? error.message : 'Jadwal gagal disimpan. Coba lagi.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (scheduleId === null) return;

    setDeleting(true);
    setSubmitError(null);
    try {
      await deleteSchedule(db, scheduleId);
      requestReminderSync(db);
      setConfirmVisible(false);
      router.back();
    } catch (error) {
      console.error('[jadwal] Gagal menghapus jadwal:', error);
      setSubmitError(
        error instanceof Error ? error.message : 'Jadwal gagal dihapus. Coba lagi.'
      );
      setConfirmVisible(false);
    } finally {
      setDeleting(false);
    }
  };

  const courseTriggerValue = effectiveIsNewCourse
    ? newCourseName.trim() || 'Mata kuliah baru'
    : (selectedCourse?.name ?? '');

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
            title={scheduleId === null ? 'Tambah jadwal' : 'Ubah jadwal'}
            subtitle="Jadwal berlaku setiap minggu"
          />

          <View style={styles.form}>
            <FormCard>
              <SelectRow
                label="Mata kuliah"
                sheetTitle="Pilih mata kuliah"
                value={courseTriggerValue}
                placeholder="Pilih mata kuliah"
                error={effectiveIsNewCourse ? errors.courseName : undefined}
                onLayout={(event) => recordFieldY('courseName', event.nativeEvent.layout.y)}
                selected={
                  effectiveIsNewCourse
                    ? null
                    : selectedCourseId === null
                      ? null
                      : String(selectedCourseId)
                }
                options={courseOptions}
                onSelect={(value) => {
                  if (value !== null) {
                    setIsNewCourse(false);
                    setSelectedCourseId(Number(value));
                  }
                }}
                footer={(closeSheet) => (
                  <View>
                    <SheetOptionRow
                      label="+ Mata kuliah baru"
                      selected={effectiveIsNewCourse}
                      onPress={() => {
                        setIsNewCourse(true);
                        setSelectedCourseId(null);
                      }}
                    />
                    {effectiveIsNewCourse ? (
                      <View style={styles.newCourseField}>
                        <TextField
                          value={newCourseName}
                          onChangeText={setNewCourseName}
                          placeholder="Nama mata kuliah baru"
                          invalid={Boolean(errors.courseName)}
                          maxLength={80}
                          autoCapitalize="words"
                          accessibilityLabel="Nama mata kuliah baru"
                        />
                        <PrimaryButton label="Selesai" onPress={closeSheet} />
                      </View>
                    ) : null}
                  </View>
                )}
              />

              <SelectRow
                label="Hari"
                sheetTitle="Pilih hari"
                value={dayLabel}
                placeholder="Pilih hari"
                error={errors.dayOfWeek}
                onLayout={(event) => recordFieldY('dayOfWeek', event.nativeEvent.layout.y)}
                selected={String(dayOfWeek)}
                options={DAY_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                }))}
                onSelect={(value) => {
                  if (value !== null) setDayOfWeek(Number(value));
                }}
              />

              <FormRow
                label="Jam mulai"
                error={errors.startTime}
                onLayout={(event) => recordFieldY('startTime', event.nativeEvent.layout.y)}
              >
                <TimeField
                  value={startDate}
                  onChange={setStartDate}
                  invalid={Boolean(errors.startTime)}
                  accessibilityLabel="Jam mulai"
                  inline
                />
              </FormRow>

              <FormRow
                label="Jam selesai"
                error={errors.endTime}
                hint={
                  clockToMinutes(formatTimeInput(startDate)) ===
                  clockToMinutes(formatTimeInput(endDate))
                    ? 'Jam selesai harus berbeda dari jam mulai.'
                    : undefined
                }
                onLayout={(event) => recordFieldY('endTime', event.nativeEvent.layout.y)}
              >
                <TimeField
                  value={endDate}
                  onChange={setEndDate}
                  invalid={Boolean(errors.endTime)}
                  accessibilityLabel="Jam selesai"
                  inline
                />
              </FormRow>

              <FormRow
                label="Ruang kelas"
                error={errors.room}
                onLayout={(event) => recordFieldY('room', event.nativeEvent.layout.y)}
              >
                <TextField
                  value={room}
                  onChangeText={setRoom}
                  placeholder="Misalnya B-204"
                  maxLength={40}
                  autoCapitalize="characters"
                  invalid={Boolean(errors.room)}
                  accessibilityLabel="Ruang kelas"
                  inline
                />
              </FormRow>

              <SelectRow
                label="Menit pengingat"
                sheetTitle="Menit pengingat"
                value={reminderTrimmed ? `${reminderTrimmed} menit` : ''}
                placeholder="Pilih menit"
                error={errors.reminderMinutes}
                onLayout={(event) => recordFieldY('reminderMinutes', event.nativeEvent.layout.y)}
                selected={reminderTrimmed || null}
                options={reminderOptions}
                onSelect={(value) => {
                  if (value !== null) setReminder(value);
                }}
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
              {scheduleId === null ? null : (
                <DangerButton
                  label="Hapus"
                  icon="trash-outline"
                  onPress={() => setConfirmVisible(true)}
                />
              )}
            </ButtonRow>

            {scheduleId === null ? null : (
              <Text style={[styles.hint, { color: today.textMuted }]}>
                Menghapus jadwal tidak menghapus tugas yang terkait mata kuliah ini.
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmVisible}
        title="Hapus jadwal ini?"
        message={`"${courseName}" akan dihapus dari jadwal mingguan. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus jadwal"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmVisible(false)}
      />
    </SafeAreaView>
  );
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
  newCourseField: {
    marginTop: todaySpacing.fieldGap,
    marginBottom: todaySpacing.sheetPadding,
    gap: todaySpacing.fieldGap,
  },
  loadingText: {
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
  hint: {
    ...todayTypography.caption,
    fontFamily: todayFontFamily.regular,
  },
});
