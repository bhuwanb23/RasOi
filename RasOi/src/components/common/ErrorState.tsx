/**
 * Phase B spec — every error must have at least one working alternative. No dead ends.
 */
import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { palette, spacing } from '../../theme';

export interface ErrorStateProps {
  icon: string;                       // emoji, ~48pt
  title: string;
  body: string;
  primaryAction: { label: string; onPress: () => void };
  secondaryAction?: { label: string; onPress: () => void };
}

export function ErrorState({ icon, title, body, primaryAction, secondaryAction }: ErrorStateProps) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm }}>
      <Text style={{ fontSize: 48 }}>{icon}</Text>
      <Text variant="titleMedium" style={{ textAlign: 'center', color: palette.onSurface }}>{title}</Text>
      <Text variant="bodyMedium" style={{ textAlign: 'center', color: palette.onSurfaceVariant }}>{body}</Text>
      <Button mode="outlined" style={{ marginTop: spacing.sm, borderColor: palette.primary }} textColor={palette.primary} onPress={primaryAction.onPress}>
        {primaryAction.label}
      </Button>
      {secondaryAction ? (
        <Button mode="text" textColor={palette.primary} onPress={secondaryAction.onPress}>{secondaryAction.label}</Button>
      ) : null}
    </View>
  );
}
