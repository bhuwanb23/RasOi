import { View } from 'react-native';
import { Text, Surface, Button } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';

/** One confirmed draft row (shared by scan results and manual add suggestions). */
export function DetectedItemCard({ name, onRemove }: { name: string; onRemove?: () => void }) {
  return (
    <Surface elevation={1} style={{ borderRadius: radius.md, padding: spacing.sm, backgroundColor: palette.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="bodyLarge" style={{ color: palette.onSurface }}>{name}</Text>
        {onRemove ? <Button compact onPress={onRemove}>Remove</Button> : null}
      </View>
    </Surface>
  );
}
