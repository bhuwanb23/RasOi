/**
 * E.2 — impact-dashboard tick-up. Ease-out cubic from 0 → value over ≤ 500 ms, rAF-driven.
 * Not a native-driver candidate (text content) — kept JS-side and cheap.
 * Reduced motion → renders the final value instantly, zero frames.
 * Not for CO₂e ranges or rupee fractions — whole numbers only by default.
 * Honesty: displays the stored value exactly; never interpolates a number that doesn't exist.
 */
import { useEffect, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;         // receives the eased value; default rounds
  style?: StyleProp<TextStyle>;
  duration?: number;                      // ms — spec budget 500
}

export function AnimatedNumber({ value, format, style, duration = 500 }: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const fmt = format ?? ((n: number) => String(Math.round(n)));
  // Instant paths are derived, not written from an effect — no cascading render (React Compiler rule).
  const instant = reducedMotion || duration <= 0 || !Number.isFinite(value);
  const [display, setDisplay] = useState<number>(() => (instant ? value : 0));

  useEffect(() => {
    if (instant) return;
    let raf = 0;
    let start: number | null = null;
    const tick = (t: number) => {
      if (start === null) start = t;
      const progress = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [instant, value, duration]);

  return <Text style={style}>{fmt(instant ? value : display)}</Text>;
}
