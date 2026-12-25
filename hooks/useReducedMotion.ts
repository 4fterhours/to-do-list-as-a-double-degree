import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

let reduceMotion: boolean | null = null;
let subscribed = false;
const listeners = new Set<() => void>();

function update(next: boolean) {
  if (reduceMotion === next) return;
  reduceMotion = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!subscribed) {
    subscribed = true;
    AccessibilityInfo.isReduceMotionEnabled().then(update, () => update(false));
    AccessibilityInfo.addEventListener('reduceMotionChanged', update);
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return reduceMotion;
}

/** `null` sampai setelan sistem selesai dibaca; animasi ditahan sementara itu. */
export function useReducedMotion(): boolean | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
