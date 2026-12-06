/**
 * Phase B spec — THE urgency chip. Every rendered chip always includes "(est.)".
 * No exceptions, no toggles. Colors are spec-hardcoded; AA text review is scheduled in Phase E.
 * Text on these fills: critical/warning/safe/frozen — see B.2 logs.
 */
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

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
  let tone = TONES.safe;
  let text = '';
  if (daysLeft === null) { tone = TONES.frozen; text = 'frozen'; }
  else if (daysLeft <= 0) { tone = TONES.critical; text = 'use today (est.)'; }
  else if (daysLeft <= 4) { tone = TONES.warning; text = `~${daysLeft} days left (est.)`; }
  else { tone = TONES.safe; text = `~${daysLeft} days left (est.)`; }

  const padH = size === 'sm' ? 10 : 12;
  const padV = size === 'sm' ? 3 : 5;
  return (
    <View style={[styles.chip, { backgroundColor: tone.bg, paddingHorizontal: padH, paddingVertical: padV }]}>
      <Text style={[styles.text, size === 'sm' && styles.textSm, { color: tone.fg }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 999, alignSelf: 'flex-start' },
  text: { fontSize: 13, fontWeight: '600', letterSpacing: 0.1 },
  textSm: { fontSize: 11 },
});
