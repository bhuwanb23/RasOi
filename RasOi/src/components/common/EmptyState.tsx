import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, spacing } from '../../theme';

interface Props {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}
export function EmptyState({ icon, title, body, actionLabel, onAction }: Props) {
  return (
    <View style={{ alignItems: 'center', padding: spacing.xl, gap: spacing.sm }}>
      <MaterialCommunityIcons name={icon} size={56} color={palette.onSurfaceVariant} />
      <Text variant="titleMedium" style={{ textAlign: 'center', color: palette.onSurface }}>{title}</Text>
      {body ? <Text variant="bodyMedium" style={{ textAlign: 'center', color: palette.onSurfaceVariant }}>{body}</Text> : null}
      {actionLabel && onAction ? <Button mode="contained" style={{ marginTop: spacing.sm }} onPress={onAction}>{actionLabel}</Button> : null}
    </View>
  );
}
