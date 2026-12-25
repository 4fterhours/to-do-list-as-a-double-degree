import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SHEET_ANIMATION_MS = 250;

const PRESS_SCALE = 0.97;
const PRESS_DURATION_MS = 100;
const REVEAL_DURATION_MS = 220;
const REVEAL_STAGGER_MS = 40;
const REVEAL_MAX_CARDS = 6;
const REVEAL_TRANSLATE_Y = 8;
const INITIAL_REVEAL_WINDOW_MS =
  REVEAL_DURATION_MS + REVEAL_STAGGER_MS * (REVEAL_MAX_CARDS - 1);

export function animateLayoutChange() {
  LayoutAnimation.configureNext({
    duration: REVEAL_DURATION_MS,
    create: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
    update: { type: LayoutAnimation.Types.easeInEaseOut },
    delete: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
  });
}

type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  pressedOpacity?: number;
  disabledOpacity?: number;
};

/** Pressable dengan umpan balik tekan scale 0.97 (100 ms) yang menghormati reduce motion. */
export function PressableScale({
  style,
  children,
  disabled,
  pressedOpacity = 1,
  disabledOpacity,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const [opacity] = useState(() => new Animated.Value(1));

  const animateTo = (pressed: boolean) => {
    const targetScale = pressed ? PRESS_SCALE : 1;
    const targetOpacity = pressed ? pressedOpacity : 1;

    if (reduced !== false) {
      scale.setValue(1);
      opacity.setValue(targetOpacity);
      return;
    }

    Animated.parallel([
      Animated.timing(scale, {
        toValue: targetScale,
        duration: PRESS_DURATION_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: targetOpacity,
        duration: PRESS_DURATION_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressIn = (event: GestureResponderEvent) => {
    animateTo(true);
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    animateTo(false);
    onPressOut?.(event);
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        style,
        {
          opacity: disabled ? (disabledOpacity ?? 1) : opacity,
          transform: [{ scale }],
        },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

/**
 * Animasi masuk kartu: fade + geser 8 dp, jeda 40 ms, maksimal 6 kartu.
 * `animate` hanya bernilai true pada pemuatan pertama layar.
 */
export function Reveal({
  index,
  animate,
  children,
}: {
  index: number;
  animate: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const shouldAnimate = animate && index < REVEAL_MAX_CARDS;
  const [progress] = useState(
    () => new Animated.Value(shouldAnimate && reduced !== true ? 0 : 1)
  );
  const started = useRef(false);

  useEffect(() => {
    if (reduced === true) {
      progress.stopAnimation();
      progress.setValue(1);
      started.current = true;
      return;
    }
    if (!shouldAnimate) {
      progress.setValue(1);
      started.current = true;
      return;
    }
    if (reduced === null || started.current) return;

    started.current = true;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: REVEAL_DURATION_MS,
      delay: index * REVEAL_STAGGER_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [index, progress, reduced, shouldAnimate]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [REVEAL_TRANSLATE_Y, 0],
  });

  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

/**
 * Menandai apakah daftar sedang berada pada pemuatan pertama yang boleh
 * menganimasikan kartu; pemuatan ulang saat layar kembali fokus tidak dihitung.
 */
export function useInitialReveal(ready: boolean): {
  reveal: boolean;
  stop: () => void;
} {
  const [consumed, setConsumed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reveal = ready && !consumed;

  useEffect(() => {
    if (!ready || consumed || timerRef.current !== null) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setConsumed(true);
    }, INITIAL_REVEAL_WINDOW_MS);
  }, [ready, consumed]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    []
  );

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setConsumed(true);
  }, []);

  return { reveal, stop };
}
