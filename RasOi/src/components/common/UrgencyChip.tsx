/**
 * Phase B spec — THE urgency chip. Every rendered chip always includes "(est.)".
 * No exceptions, no toggles. Colors are spec-hardcoded; AA text review is scheduled in Phase E.
 * E.2: urgency tone changes cross-fade over 200 ms. Color props are JS-thread-only in RN,
 * so that one animation opts out of useNativeDriver deliberately (documented deviation).
 * Reduced motion → tone switches instantly.
 */
import { Animated, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getUrgency } from '../../lib/engines/shelfLife';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface UrgencyChipProps {
  daysLeft: number | null; // null = frozen
  size?: 'sm' | 'md';
}

type Tone = { bg: string; fg: string };
const TONES: Record<'frozen' | 'critical' | 'warning' | 'safe', Tone> = {
  frozen:   { bg: '#42A5F5', fg: '#FFFFFF' },
  critical: { bg: '#F44336', fg: '#FFFFFF' },
  warning:  { bg: '#FF9800', fg: '#1A1A1A' },
  safe:     { bg: '#4CAF50', fg: '#FFFFFF' },
};

export function UrgencyChip({ daysLeft, size = 'md' }: UrgencyChipProps) {
  const urgency = getUrgency(daysLeft);
  let tone = TONES.safe;
  let text = '';
  if (urgency === 'frozen') { tone = TONES.frozen; text = 'frozen'; }
  else if (urgency === 'critical') {
    tone = TONES.critical;
    text = daysLeft !== null && daysLeft < 0 ? `overdue by ${-daysLeft}d (est.)` : 'use today (est.)';
  }
  else if (urgency === 'warning') { tone = TONES.warning; text = `~${daysLeft} days left (est.)`; }
  else { tone = TONES.safe; text = `~${daysLeft} days left (est.)`; }

  const reducedMotion = useReducedMotion();
  const fromRef = useRef(tone.bg);
  const [fromColor, setFromColor] = useState(tone.bg);
  // Stable Animated.Value via useMemo — no ref read during render (React Compiler rule).
  const anim = useMemo(() => new Animated.Value(1), []);

  /* eslint-disable react-hooks/set-state-in-effect -- E.2 color cross-fade: the previous tone must be committed before the JS-thread color interpolation runs; RN cannot animate color natively. */
  useEffect(() => {
    if (fromRef.current === tone.bg) return;
    const from = fromRef.current;
    fromRef.current = tone.bg;
    if (reducedMotion) { setFromColor(tone.bg); anim.setValue(1); return; }
    setFromColor(from);
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: false }).start(); // documented: colors are JS-thread
  }, [tone.bg, reducedMotion, anim]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const bg = anim.interpolate({ inputRange: [0, 1], outputRange: [fromColor, tone.bg] });
  const padH = size === 'sm' ? 10 : 12;
  const padV = size === 'sm' ? 3 : 5;
  return (
    <Animated.View style={[styles.chip, { backgroundColor: bg, paddingHorizontal: padH, paddingVertical: padV }]}>
      <Text style={[styles.text, size === 'sm' && styles.textSm, { color: tone.fg }]}>{text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 999, alignSelf: 'flex-start' },
  text: { fontSize: 13, fontWeight: '600', letterSpacing: 0.1 },
  textSm: { fontSize: 11 },
});
