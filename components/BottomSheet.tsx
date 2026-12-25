import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  geometry,
  overlay,
  radius,
  todayFontFamily,
  todaySheet,
  todaySpacing,
  todayTypography,
} from '../lib/tokens';
import { useTheme } from '../theme/useTheme';
import { PressableScale, SHEET_ANIMATION_MS } from './Motion';

/** Kerangka bottom sheet bersama: handle, header, backdrop, animasi, safe area. */
export function BottomSheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
}) {
  const { colors } = useTheme();
  const today = colors.today;
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useEffect(() => {
    if (!visible) return;
    Keyboard.dismiss();
    progress.stopAnimation();
    if (reducedRef.current !== false) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: SHEET_ANIMATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, visible]);

  useEffect(() => {
    return () => progress.stopAnimation();
  }, [progress]);

  const requestClose = () => {
    Keyboard.dismiss();
    if (reduced !== false) {
      onClose();
      return;
    }
    progress.stopAnimation();
    const animation = Animated.timing(progress, {
      toValue: 0,
      duration: SHEET_ANIMATION_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) onClose();
    });
  };

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={requestClose}
    >
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={requestClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup pilihan"
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: today.card,
              paddingBottom: Math.max(insets.bottom, todaySpacing.sheetPadding),
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: today.divider }]} />
          </View>
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: today.textPrimary }]}>{title}</Text>
            <PressableScale
              onPress={requestClose}
              pressedOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              style={[styles.closeButton, { backgroundColor: today.background }]}
            >
              <Ionicons name="close" size={geometry.icon} color={today.textPrimary} />
            </PressableScale>
          </View>
          {children(requestClose)}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: overlay.scrim,
  },
  sheet: {
    maxHeight: '80%',
    borderTopLeftRadius: todaySheet.topRadius,
    borderTopRightRadius: todaySheet.topRadius,
    paddingTop: todaySpacing.sheetPadding,
    paddingHorizontal: todaySpacing.sheetPadding,
  },
  handleWrap: {
    alignItems: 'center',
    marginBottom: todaySpacing.cardGap,
  },
  handle: {
    width: todaySheet.handleWidth,
    height: todaySheet.handleHeight,
    borderRadius: radius.pill,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: todaySpacing.cardGap,
    marginBottom: todaySpacing.cardInnerGap,
  },
  sheetTitle: {
    ...todayTypography.sectionTitle,
    fontFamily: todayFontFamily.bold,
    flexShrink: 1,
  },
  closeButton: {
    width: geometry.touchTarget,
    height: geometry.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    flexShrink: 0,
  },
});
