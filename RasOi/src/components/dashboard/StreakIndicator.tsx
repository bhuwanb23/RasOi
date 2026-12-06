import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { palette, spacing } from '../../theme';

/** Forgiving streak — rest weeks allowed. Optional (P1); hidden at 0. */
export function StreakIndicator({ weeks }: { weeks: number }) {
  if (weeks <= 0) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Text variant="titleMedium" style={{ color: palette.primary }}>🌱 {weeks} clear-out week{weeks === 1 ? '' : 's'}</Text>
      <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>rest weeks allowed</Text>
    </View>
  );
}
