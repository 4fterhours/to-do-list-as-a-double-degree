import { Ionicons } from '@expo/vector-icons';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { useReminderStatus, type ReminderStatus } from '../hooks/useReminderStatus';
import {
  geometry,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { PrimaryButton, SecondaryButton } from './Buttons';

type Presentation = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  caption: string;
  action?: 'enable' | 'settings' | 'retry';
};

function present(status: ReminderStatus): Presentation {
  switch (status.kind) {
    case 'checking':
      return {
        icon: 'notifications-outline',
        title: 'Memeriksa pengingat…',
        caption: 'Menyesuaikan pengingat dengan jadwal terbaru.',
      };
    case 'active':
      return {
        icon: 'notifications-outline',
        title: 'Pengingat kelas aktif',
        caption:
          status.activeCount === 0
            ? 'Tambahkan jadwal untuk mulai menerima pengingat.'
            : `${status.activeCount} jadwal punya pengingat. Notifikasi muncul sebelum kelas dimulai.`,
      };
    case 'inactive':
      return {
        icon: 'notifications-off-outline',
        title: 'Pengingat belum aktif',
        caption:
          'Jadwal tetap tersimpan seperti biasa. Aktifkan izin notifikasi agar pengingat bisa muncul.',
        action: 'enable',
      };
    case 'blocked':
      return {
        icon: 'notifications-off-outline',
        title: 'Izin notifikasi diblokir',
        caption:
          'Pengingat tidak bisa diminta lagi dari aplikasi. Buka Pengaturan aplikasi lalu izinkan Notifikasi.',
        action: 'settings',
      };
    case 'unsupported':
      return {
        icon: 'notifications-off-outline',
        title: 'Pengingat hanya tersedia di Android dan iOS',
        caption: 'Di web, jadwal bisa dilihat dan diubah, tetapi notifikasi tidak dijadwalkan.',
      };
    case 'unavailable':
      return {
        icon: 'notifications-off-outline',
        title: 'Pengingat belum ada di versi aplikasi ini',
        caption:
          'Versi aplikasi yang terpasang belum memuat fitur notifikasi, jadi pengingat kelas tidak bisa dijadwalkan. Jadwal dan tugas tetap bisa dipakai seperti biasa. Pengingat akan tersedia setelah versi terbaru aplikasi dipasang.',
      };
    case 'error':
      return {
        icon: 'alert-circle-outline',
        title: 'Pengingat gagal dijadwalkan',
        caption: `Jadwal tetap tersimpan, tetapi pengingat belum bisa dijadwalkan. ${status.message} Coba lagi; bila terus gagal, periksa izin notifikasi di Pengaturan aplikasi.`,
        action: 'retry',
      };
  }
}

export function ReminderStatusCard() {
  const { colors } = useTheme();
  const today = colors.today;
  const { status, busy, enable, refresh } = useReminderStatus();
  const presentation = present(status);

  const isWarning = status.kind === 'blocked' || status.kind === 'error';
  const iconColor = isWarning ? colors.overdue.text : today.textMuted;

  if (status.kind === 'active') {
    return (
      <View
        style={styles.compact}
        accessible
        accessibilityLabel={`${presentation.title}. ${presentation.caption}`}
      >
        <Ionicons name={presentation.icon} size={geometry.icon} color={iconColor} />
        <View style={styles.compactText}>
          <Text style={[styles.title, { color: today.textPrimary }]}>
            {presentation.title}
          </Text>
          <Text style={[styles.caption, { color: today.textMuted }]}>
            {presentation.caption}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: today.card }]}>
      <View style={styles.heading}>
        <Ionicons name={presentation.icon} size={geometry.icon} color={iconColor} />
        <Text style={[styles.title, { color: today.textPrimary }]}>{presentation.title}</Text>
      </View>

      <Text style={[styles.caption, { color: today.textMuted }]}>{presentation.caption}</Text>

      {presentation.action === 'enable' ? (
        <View style={styles.action}>
          <PrimaryButton
            label={busy ? 'Mengaktifkan…' : 'Aktifkan pengingat'}
            icon="notifications-outline"
            onPress={enable}
            disabled={busy}
          />
        </View>
      ) : null}

      {presentation.action === 'settings' ? (
        <View style={styles.action}>
          <SecondaryButton
            label="Buka Pengaturan"
            icon="settings-outline"
            onPress={() => {
              void Linking.openSettings();
            }}
          />
        </View>
      ) : null}

      {presentation.action === 'retry' ? (
        <View style={styles.action}>
          <SecondaryButton label="Coba lagi" icon="refresh-outline" onPress={refresh} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    padding: todaySpacing.cardPadding,
    marginTop: todaySpacing.sectionGap,
    marginBottom: todaySpacing.sectionGap,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: todaySpacing.cardGap,
    marginTop: todaySpacing.sectionGap,
    marginBottom: todaySpacing.sectionGap,
  },
  compactText: {
    flex: 1,
    gap: todaySpacing.infoGap,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: todaySpacing.cardGap,
  },
  title: {
    ...todayTypography.taskTitle,
    fontFamily: todayFontFamily.semiBold,
    flexShrink: 1,
  },
  caption: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
    marginTop: todaySpacing.infoGap,
  },
  action: {
    marginTop: todaySpacing.cardGap,
    alignItems: 'flex-start',
  },
});
