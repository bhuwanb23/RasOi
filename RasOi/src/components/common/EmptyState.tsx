/**
 * Phase B spec — zero guilt copy, zero sad faces. Invitations, never scolding.
 * If no actionLabel → no button renders. Never a disabled button.
 */
import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { palette, spacing } from '../../theme';

export interface EmptyStateProps {
  icon: string;                       // emoji, ~48pt
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={{ alignItems: 'center', padding: spacing.xl, gap: spacing.sm }}>
      <Text style={{ fontSize: 48 }}>{icon}</Text>
      <Text variant="titleMedium" style={{ textAlign: 'center', color: palette.onSurface }}>{title}</Text>
      <Text variant="bodyMedium" style={{ textAlign: 'center', color: palette.onSurfaceVariant }}>{body}</Text>
      {actionLabel && onAction ? (
        <Button mode="outlined" style={{ marginTop: spacing.sm, borderColor: palette.primary }} textColor={palette.primary} onPress={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}
