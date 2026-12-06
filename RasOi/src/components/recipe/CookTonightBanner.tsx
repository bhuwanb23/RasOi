import { View } from 'react-native';
import { Text, Button, Surface } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';

/** The single highlighted suggestion. Denominator is honest: "uses 2 at-risk items", never a fake count. */
export function CookTonightBanner({ recipeName, atRiskUsed, onCook }: { recipeName: string; atRiskUsed: number; onCook: () => void }) {
  return (
    <Surface elevation={2} style={{ borderRadius: radius.lg, padding: spacing.md, backgroundColor: palette.primaryContainer }}>
      <Text variant="labelLarge" style={{ color: palette.primary }}>Cook this tonight</Text>
      <Text variant="titleLarge" style={{ color: palette.onSurface, marginVertical: spacing.xs }}>{recipeName}</Text>
      <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>
        {atRiskUsed > 0 ? `Uses ${atRiskUsed} item${atRiskUsed === 1 ? '' : 's'} expiring soon` : 'A solid pick from your pantry'}
      </Text>
      <Button mode="contained" style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }} onPress={onCook}>Open recipe</Button>
    </Surface>
  );
}
