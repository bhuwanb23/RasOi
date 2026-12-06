import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
import { Surface } from 'react-native-paper';

/** Labeled tally card. Every number carries its unit and honest caption. */
export function ImpactCounter({ value, label, caption }: { value: string; label: string; caption?: string }) {
  return (
    <Surface elevation={1} style={{ borderRadius: radius.lg, padding: spacing.md, backgroundColor: palette.surface, alignItems: 'center', minWidth: 104 }}>
      <Text variant="headlineMedium" style={{ color: palette.primary, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Text variant="labelMedium" style={{ color: palette.onSurface, textAlign: 'center' }}>{label}</Text>
      {caption ? <Text variant="labelSmall" style={{ color: palette.onSurfaceVariant, textAlign: 'center', marginTop: 2 }}>{caption}</Text> : null}
    </Surface>
  );
}
