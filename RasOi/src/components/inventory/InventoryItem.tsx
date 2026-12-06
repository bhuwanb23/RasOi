import { View } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
import { ExpiryBadge } from './ExpiryBadge';
import type { InventoryRow } from '../../lib/database/queries';

export function InventoryItem({ item, onPress }: { item: InventoryRow; onPress?: () => void }) {
  return (
    <Surface elevation={1} style={{ borderRadius: radius.md, padding: spacing.md, marginVertical: spacing.xs, backgroundColor: palette.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text variant="titleMedium" style={{ color: palette.onSurface }}>{item.name}</Text>
          <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>{Math.round(item.quantity_g)} g · {item.storage_method}</Text>
        </View>
        <ExpiryBadge useByEstimate={item.estimated_expiry} />
      </View>
    </Surface>
  );
}
