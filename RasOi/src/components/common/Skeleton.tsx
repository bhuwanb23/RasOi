/**
 * E.1 — skeleton placeholder. Warm grey on the #FAFAF5 background, 1.5 s opacity pulse.
 * Reduced motion → static mid-grey, no animation at all.
 * Rule from spec: anything under ~300 ms gets NO loading UI — use this only for
 * screens that genuinely populate slowly. Never render a skeleton "just in case".
 */
import { useEffect, useMemo } from 'react';
import { Animated, type ViewStyle, type StyleProp } from 'react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface SkeletonProps {
  width: number | string;   // number for px, '100%' for full
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

const PULSE_LOW = 0.3;
const PULSE_HIGH = 0.7;
const PULSE_HALF_CYCLE_MS = 750; // 1.5 s full cycle

export function Skeleton({ width, height, borderRadius = 4, style }: SkeletonProps) {
  const reducedMotion = useReducedMotion();
  // Animated.Value is a stable animation object, not a render snapshot — useMemo avoids reading a ref during render.
  const pulse = useMemo(() => new Animated.Value(PULSE_LOW), []);

  useEffect(() => {
    if (reducedMotion) {
      pulse.stopAnimation();
      pulse.setValue(0.55); // static mid-grey — visible placeholder, zero motion
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: PULSE_HIGH, duration: PULSE_HALF_CYCLE_MS, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: PULSE_LOW, duration: PULSE_HALF_CYCLE_MS, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion, pulse]);

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[{ width: width as ViewStyle['width'], height, borderRadius, backgroundColor: '#E8E8E0', opacity: pulse }, style]}
    />
  );
}

/** The spec's list-row placeholder: icon circle + two text lines + trailing chip. */
export function SkeletonRow() {
  return (
    <Animated.View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 }}>
      <Skeleton width={40} height={40} borderRadius={20} />
      <Animated.View style={{ flex: 1, gap: 6 }}>
        <Skeleton width="60%" height={16} borderRadius={4} />
        <Skeleton width="40%" height={12} borderRadius={4} />
      </Animated.View>
      <Skeleton width={100} height={28} borderRadius={14} />
    </Animated.View>
  );
}
