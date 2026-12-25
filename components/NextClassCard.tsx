import { StyleSheet, Text, View } from 'react-native';

import type { Schedule } from '../db/types';
import {
  radius,
  tabularNumbers,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { getClassTiming, toSpokenTime } from '../lib/time';
import { useTheme } from '../theme/useTheme';

/**
 * Kartu hitam Hari Ini: kelas yang sedang berlangsung, atau kelas berikutnya,
 * atau "Kelas hari ini selesai" bila tidak ada kelas tersisa.
 */

type Props = {
  schedule: Schedule | null;
  now: Date;
};

export function NextClassCard({ schedule, now }: Props) {
  const { colors } = useTheme();
  const today = colors.today;

  if (!schedule) {
    return (
      <View
        style={[styles.card, { backgroundColor: today.darkCard }]}
        accessible
        accessibilityLabel="Kelas hari ini selesai. Tidak ada jadwal lagi untuk hari ini."
      >
        <Text style={[styles.label, { color: today.accent }]}>Hari ini</Text>
        <Text style={[styles.courseNoMeta, { color: today.darkCardText }]}>
          Kelas hari ini selesai
        </Text>
      </View>
    );
  }

  const isOngoing = getClassTiming(schedule, now).status === 'ongoing';
  const room = schedule.room ?? 'Ruang belum ditentukan';
  const spokenRoom = schedule.room ? `ruang ${schedule.room}` : 'ruang belum ditentukan';

  return (
    <View
      style={[styles.card, { backgroundColor: today.darkCard }]}
      accessible
      accessibilityLabel={[
        isOngoing ? 'Sedang berlangsung' : 'Kelas berikutnya',
        schedule.courseName,
        `${toSpokenTime(schedule.startTime)} sampai ${toSpokenTime(schedule.endTime)}`,
        spokenRoom,
      ].join(', ')}
    >
      <Text style={[styles.label, { color: today.accent }]}>
        {isOngoing ? 'Sedang berlangsung' : 'Kelas berikutnya'}
      </Text>
      <Text style={[styles.course, { color: today.darkCardText }]}>{schedule.courseName}</Text>      <View style={styles.metaRow}>
        <Text style={[styles.meta, { color: today.darkCardMuted }]}>
          {schedule.startTime} - {schedule.endTime}
        </Text>
        <Text style={[styles.meta, styles.metaRight, { color: today.darkCardMuted }]}>{room}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.large,
    padding: todaySpacing.darkCardPadding,
  },
  label: {
    ...todayTypography.cardLabel,
    fontFamily: todayFontFamily.semiBold,
    marginBottom: todaySpacing.darkLabelGap,
  },
  course: {
    ...todayTypography.cardCourse,
    fontFamily: todayFontFamily.bold,
    marginBottom: todaySpacing.darkMetaGap,
  },
  courseNoMeta: {
    ...todayTypography.cardCourse,
    fontFamily: todayFontFamily.bold,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: todaySpacing.cardInnerGap,
  },
  meta: {
    ...todayTypography.cardMeta,
    ...tabularNumbers,
    fontFamily: todayFontFamily.medium,
    flexShrink: 1,
  },
  metaRight: {
    textAlign: 'right',
  },
});
