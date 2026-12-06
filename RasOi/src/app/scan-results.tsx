/**
 * B.4 — Review gate before anything touches inventory. Available for scan + type-to-add paths.
 * Copy rule (absolute): never say "confidence" or a percentage to the user —
 * say "Not sure about this one." Group headers are "Looks right" / "Not sure about this one".
 * SHELL DATA below — replaced by scanStore → confirmAndAddToInventory in Phase C.
 */
import { useState } from 'react';
import { ScrollView, View, Image } from 'react-native';
import { Text, Button, Appbar, Portal, Modal, SegmentedButtons, IconButton, Snackbar, Menu, Divider } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScanResultItem } from '../components/scan/ScanResultItem';
import { EmptyState } from '../components/common/EmptyState';
import { palette, spacing, radius } from '../theme';
import { FOOD_ITEMS } from '../lib/data/foodItems';
import type { StorageClass } from '../types/food';
import { calculateShelfLife } from '../lib/engines/shelfLife';
import { useAppStore } from '../stores/appStore';
import { todayISO } from '../lib/utils/dateHelpers';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace in Phase C (scanStore → confirmAndAddToInventory)
// Search: "SHELL DATA" to find all replacement points
// ═══════════════════════════════════════════════
interface ShellScanResult {
  id: string; name: string; icon: string; confidence: number;
  storage: StorageClass; shelfLife: number | null;
  quantity: number; unit: 'g' | 'ml' | 'piece';
  suggestions?: string[];
}
const SHELL_SCAN_RESULTS: ShellScanResult[] = [
  { id: 'r1', name: 'Tomato',       icon: '🍅', confidence: 0.92, storage: 'fridge', shelfLife: 10, quantity: 500, unit: 'g' },
  { id: 'r2', name: 'Coriander',    icon: '🌿', confidence: 0.88, storage: 'fridge', shelfLife: 4,  quantity: 100, unit: 'g' },
  { id: 'r3', name: 'Green leaves', icon: '🌿', confidence: 0.45, storage: 'fridge', shelfLife: null, quantity: 100, unit: 'g', suggestions: ['Coriander', 'Mint', 'Curry Leaves'] },
];
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const MUT = '#6B6B60';

export default function ScanResultsScreen() {
  const router = useRouter();
  const { imageUri } = useLocalSearchParams<{ imageUri?: string }>();
  const [items, setItems] = useState(SHELL_SCAN_RESULTS);
  const [editId, setEditId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [snackVisible, setSnackVisible] = useState(false);
  const globalReduceDays = useAppStore((st) => st.defaultReduceDays);

  const editing = items.find((i) => i.id === editId) ?? null;
  const [editName, setEditName] = useState('');
  const [editStorage, setEditStorage] = useState<StorageClass>('fridge');
  const [editQty, setEditQty] = useState(500);

  const openEdit = (item: ShellScanResult) => {
    setEditId(item.id);
    setEditName(item.name);
    setEditStorage(item.storage);
    setEditQty(item.quantity);
  };

  // C.1 engine — storage-aware, user’s global reduction applied, freezer→counter fallback handled
  const seedShelfLife = (name: string, storage: StorageClass): number | null => {
    const f = FOOD_ITEMS.find((i) => i.name.toLowerCase() === name.toLowerCase());
    if (!f) return null;
    const r = calculateShelfLife({
      foodItem: f,
      storageMethod: storage,
      addedDate: todayISO(),
      userReduceDays: globalReduceDays,
    });
    return r.baseShelfLifeDays == null ? null : r.shelfLifeDays;
  };
  const freezerFallbackFor = (name: string, storage: StorageClass): boolean => {
    if (storage !== 'freezer') return false;
    const f = FOOD_ITEMS.find((i) => i.name.toLowerCase() === name.toLowerCase());
    return f ? f.shelfLifeFreezerDays == null && f.shelfLifeCounterDays != null : false;
  };

  const saveEdit = () => {
    if (!editing) return;
    setItems((list) => list.map((i) => (i.id === editId ? { ...i, name: editName, storage: editStorage, quantity: editQty, shelfLife: seedShelfLife(editName, editStorage), suggestions: undefined, confidence: Math.max(i.confidence, 0.8) } : i)));
    setEditId(null);
  };

  const removeItem = (id: string) => setItems((list) => list.filter((i) => i.id !== id));
  const pickSuggestion = (id: string, name: string) => setItems((list) => list.map((i) => (i.id === id ? { ...i, name, confidence: 0.8, shelfLife: seedShelfLife(name, i.storage), suggestions: undefined } : i)));

  const high = items.filter((i) => i.confidence >= 0.7);
  const low = items.filter((i) => i.confidence < 0.7);

  const onAddAll = () => {
    // Shell: nothing is persisted — Phase C does the real batch write. The snackbar says so.
    setSnackVisible(true);
  };

  if (items.length === 0) {
    return (
      <EmptyState
        icon="🧺"
        title="Nothing to review"
        body="Nothing was detected or queued. Typing what you have always works."
        actionLabel="Type items instead →"
        onAction={() => router.replace('/manual-add')}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Review Items" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }}>
        <Text variant="bodyLarge" style={{ color: MUT }}>We think these are in your kitchen. Tap any to correct.</Text>
        {imageUri ? (
          <Image source={{ uri: imageUri }} accessibilityLabel="Your captured photo" style={{ width: '100%', height: 160, borderRadius: radius.md, backgroundColor: palette.surfaceVariant }} />
        ) : null}

        {high.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <Text variant="labelLarge" style={{ color: MUT, textTransform: 'uppercase' }}>Looks right</Text>
            {high.map((item) => (
              <ScanResultItem key={item.id} {...item} unit={item.unit} onEdit={() => openEdit(item)} onRemove={() => removeItem(item.id)} />
            ))}
          </View>
        ) : null}

        {low.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <Text variant="labelLarge" style={{ color: MUT, textTransform: 'uppercase' }}>Not sure about this one</Text>
            {low.map((item) => (
              <ScanResultItem key={item.id} {...item} unit={item.unit} onEdit={() => openEdit(item)} onRemove={() => removeItem(item.id)} onSelectSuggestion={(name) => pickSuggestion(item.id, name)} />
            ))}
          </View>
        ) : null}

        <Button mode="text" textColor="#2E7D32" onPress={() => router.push('/manual-add')} style={{ alignSelf: 'flex-start' }}>
          + Add another item
        </Button>

        <Button mode="contained" style={{ backgroundColor: '#2E7D32' }} disabled={items.length === 0} onPress={onAddAll}>
          Add {items.length} item{items.length === 1 ? '' : 's'} to inventory
        </Button>
        <Text variant="labelSmall" style={{ color: MUT, textAlign: 'center' }}>Items are estimates and can be edited anytime in Pantry</Text>
      </ScrollView>

      {/* Edit modal — dropdown from the 50-item seed list; shelf-life preview from seed lifetimes (storage-aware) */}
      <Portal>
        <Modal visible={editing !== null} onDismiss={() => setEditId(null)} contentContainerStyle={{ backgroundColor: palette.surface, margin: spacing.lg, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md }}>
          <Text variant="titleMedium" style={{ color: palette.onSurface }}>Edit Item</Text>

          <Text variant="labelLarge" style={{ color: MUT }}>Item</Text>
          <Menu visible={menuOpen} onDismiss={() => setMenuOpen(false)} anchor={<Button mode="outlined" onPress={() => setMenuOpen(true)}>{editName} ▼</Button>}>
            {FOOD_ITEMS.map((f) => (
              <Menu.Item key={f.slug} onPress={() => { setEditName(f.name); setMenuOpen(false); }} title={f.name} />
            ))}
          </Menu>

          <Text variant="labelLarge" style={{ color: MUT }}>Storage</Text>
          <SegmentedButtons value={editStorage} onValueChange={(v) => setEditStorage(v as StorageClass)} buttons={[{ value: 'counter', label: 'Counter' }, { value: 'fridge', label: 'Fridge' }, { value: 'freezer', label: 'Freezer' }]} />

          <Text variant="labelLarge" style={{ color: MUT }}>Amount</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
            <IconButton icon="minus-circle-outline" onPress={() => setEditQty((q) => Math.max(100, q - 100))} />
            <Text variant="titleMedium" style={{ color: palette.onSurface }}>{editQty} g</Text>
            <IconButton icon="plus-circle-outline" onPress={() => setEditQty((q) => q + 100)} />
          </View>

          <Text variant="labelLarge" style={{ color: MUT }}>Estimated shelf life</Text>
          <Text variant="bodyMedium" style={{ color: palette.onSurface }}>
            {(() => { const d = seedShelfLife(editName, editStorage); return d === null ? 'no estimate — check before use' : `~${d % 1 === 0 ? d : d.toFixed(1)} days (est.)`; })()}
          </Text>
          {freezerFallbackFor(editName, editStorage) ? (
            <Text variant="labelSmall" style={{ color: MUT }}>Freezer data not available for this item — counter estimate used.</Text>
          ) : null}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Button mode="text" onPress={() => setEditId(null)}>Cancel</Button>
            <Button mode="contained" style={{ backgroundColor: '#2E7D32' }} onPress={saveEdit}>Save</Button>
          </View>
        </Modal>
      </Portal>

      <Snackbar visible={snackVisible} onDismiss={() => { setSnackVisible(false); router.replace('/(tabs)/inventory'); }} duration={3000} action={{ label: 'Open Pantry', onPress: () => { setSnackVisible(false); router.replace('/(tabs)/inventory'); } }}>
        Demo shell — items are not saved yet (Phase C wires the write)
      </Snackbar>
    </View>
  );
}
