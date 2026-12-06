import { View } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
import { LABEL_CO2E_SCENARIO, LABEL_NOT_SAFETY_TOOL } from '../../lib/utils/constants';

/**
 * Scenario CO₂e, 0–100% displacement. NOT a measured saving. Replaces the banned
 * "= X km not driven" equivalence card.
 */
export function ScenarioCO2Card({ kgMin, kgMax }: { kgMin: number; kgMax: number }) {
  return (
    <Surface elevation={1} style={{ borderRadius: radius.lg, padding: spacing.md, backgroundColor: palette.urgencySafeBg, gap: spacing.xs }}>
      <Text variant="labelLarge" style={{ color: palette.onPrimaryContainer }}>{LABEL_CO2E_SCENARIO}</Text>
      <Text variant="titleLarge" style={{ color: palette.onSurface, fontVariant: ['tabular-nums'] }}>
        {kgMin.toFixed(2)}–{kgMax.toFixed(2)} kg CO₂e
      </Text>
      <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>
        Assumes 0–100% displacement of future production; Poore & Nemecek 2018 via OWID; not India-specific. {LABEL_NOT_SAFETY_TOOL}
      </Text>
    </Surface>
  );
}
