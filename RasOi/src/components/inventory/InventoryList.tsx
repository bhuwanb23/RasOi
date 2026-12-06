import { FlatList, View } from 'react-native';
import { useInventory } from '../../hooks/useInventory';
import { InventoryItem } from './InventoryItem';
import { EmptyState } from '../common/EmptyState';
import { spacing } from '../../theme';

export function InventoryList({ onAdd }: { onAdd?: () => void }) {
  const { items } = useInventory();
  if (items.length === 0) {
    return (
      <EmptyState
        icon="fridge-outline"
        title="Nothing here yet"
        body="Type what you have, or add it from a list — nothing leaves this phone."
        actionLabel="Add an item"
        onAction={onAdd}
      />
    );
  }
  return (
    <View style={{ flex: 1, paddingHorizontal: spacing.md }}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => <InventoryItem item={item} />}
        initialNumToRender={20}
        windowSize={7}
      />
    </View>
  );
}
