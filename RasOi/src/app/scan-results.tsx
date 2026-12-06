import { ScrollView } from 'react-native';
import { Text, Button, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useScanStore } from '../stores/scanStore';
import { DetectedItemCard } from '../components/scan/DetectedItemCard';
import { EmptyState } from '../components/common/EmptyState';
import { palette, spacing, radius } from '../theme';

export default function ScanResultsScreen() {
  const router = useRouter();
  const { detectedItems, removeDetectedItem, clearScanSession, confirmAndAddToInventory } = useScanStore();

  if (detectedItems.length === 0) {
    return (
      <EmptyState
        icon="tray-remove"
        title="Nothing to confirm"
        body="Add items by typing — the camera path is spike-gated."
        actionLabel="Add an item"
        onAction={() => router.replace('/manual-add')}
      />
    );
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}>
      <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>
        Confirm what lands in the pantry. Nothing is written until you tap confirm.
      </Text>
      {detectedItems.map((d, index) => (
        <Surface key={`${d.name}-${index}`} elevation={0} style={{ borderRadius: radius.md, backgroundColor: 'transparent' }}>
          <DetectedItemCard name={`${d.name} — ${d.quantity || '≈500 g'} (${d.storage})`} onRemove={() => removeDetectedItem(index)} />
        </Surface>
      ))}
      <Button mode="contained" icon="check-all" onPress={() => { confirmAndAddToInventory(); router.replace('/(tabs)/inventory'); }}>
        Add all to pantry
      </Button>
      <Button onPress={clearScanSession}>Clear list</Button>
      <Button onPress={() => router.replace('/manual-add')}>Add another by typing</Button>
    </ScrollView>
  );
}
