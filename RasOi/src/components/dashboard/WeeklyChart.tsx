import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { palette, spacing } from '../../theme';

/** Minimal dependency-free week bars (built from Views). gifted-charts lands in Phase B if needed. */
export function WeeklyChart({ perDay }: { perDay: number[] }) {
  const max = Math.max(1, ...perDay);
  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="labelMedium" style={{ color: palette.onSurfaceVariant }}>Items used this week</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs, height: 72 }}>
        {perDay.map((n, i) => (
          <View key={i} style={{ flex: 1, height: Math.max(6, (n / max) * 72), backgroundColor: palette.primary, borderRadius: 4, opacity: n === 0 ? 0.25 : 1 }} />
        ))}
      </View>
    </View>
  );
}
