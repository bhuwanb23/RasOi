/**
 * E.2 — system-wide reduced-motion preference. Every custom animation in the app
 * must gate on this: if the user asked the OS for reduced motion, decorative
 * motion stops (screen transitions still work — they are navigation, not decoration).
 * Subscribes to live changes; safe to call anywhere.
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (mounted) setReduced(v); }).catch(() => { /* keep default false */ });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { mounted = false; try { subscription?.remove(); } catch { /* older RN may return undefined subscription */ } };
  }, []);

  return reduced;
}
