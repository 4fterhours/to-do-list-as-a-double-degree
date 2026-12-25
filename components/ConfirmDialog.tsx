import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  geometry,
  overlay,
  radius,
  todayFontFamily,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { DangerButton, SecondaryButton } from './Buttons';

/**
 * Dialog konfirmasi penghapusan dengan gaya kartu Hari Ini.
 */

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  busy = false,
}: Props) {
  const { colors } = useTheme();
  const today = colors.today;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!busy) onCancel();
      }}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={styles.backdropFill}
          onPress={onCancel}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Tutup dialog"
        />

        <View
          style={[styles.card, { backgroundColor: today.card }]}
          accessibilityViewIsModal
        >
          <Text style={[styles.title, { color: today.textPrimary }]} accessibilityRole="header">
            {title}
          </Text>
          <Text style={[styles.message, { color: today.textMuted }]}>{message}</Text>

          <View style={styles.actions}>
            <SecondaryButton label="Batal" onPress={onCancel} disabled={busy} />
            <DangerButton
              label={busy ? 'Menghapus…' : confirmLabel}
              onPress={onConfirm}
              disabled={busy}
              accessibilityLabel={confirmLabel}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: todaySpacing.screenX,
    backgroundColor: overlay.scrim,
  },
  backdropFill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    width: '100%',
    borderRadius: radius.large,
    padding: todaySpacing.darkCardPadding,
  },
  title: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
  },
  message: {
    ...todayTypography.body,
    fontFamily: todayFontFamily.regular,
    marginTop: todaySpacing.cardInnerGap,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: todaySpacing.buttonGap,
    marginTop: todaySpacing.darkMetaGap,
  },
});
