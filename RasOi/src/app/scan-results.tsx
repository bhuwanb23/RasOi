/**
 * B.4 — Review gate before anything touches inventory. Detection results arrive via the
 * `detections` navigation param (JSON array), produced only by the Phase D capture flow
 * (isMirageEnabled in aiConfig.ts — false by default). With no detections the screen renders an empty state that routes to
 * type-to-add — it NEVER shows sample/demo detections.
 * Copy rule (absolute): never say "confidence" or a percentage to the user —
 * say "Not sure about this one." Group headers are "Looks right" / "Not sure about this one".
 * D.5 (spike branch): grouping is by the mapper — 'exact' && confidence ≥ 0.5 ⇒ confirmed,
 * otherwise uncertain with ≤3 seed-similar suggestions and a permanent "None of these → type it"
 * escape hatch. No threshold theatre; the user edits or deletes any row.
 * Phase C wires the WRITE path: "Add N items" routes each confirmed row through
 * inventoryStore.addItem (C.1 engine, addedVia: 'scan').
 */
import { useState } from 'react';
import { ScrollView, View, Image } from 'react-native';
import { Text, Button, Appbar, Portal, Modal, SegmentedButtons, IconButton, Snackbar, Menu } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { safeGoBack } from '../lib/utils/navigation';
import { ScanResultItem } from '../components/scan/ScanResultItem';
import { EmptyState } from '../components/common/EmptyState';
import { palette, spacing, radius } from '../theme';
import { FOOD_ITEMS } from '../lib/data/foodItems';
import type { StorageClass } from '../types/food';
import { calculateShelfLife } from '../lib/engines/shelfLife';
import { useAppStore } from '../stores/appStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { foodIcon } from '../lib/utils/foodIcons';
import { parseQuantityToGrams } from '../lib/utils/unitConversions';
import { getSuggestionsForUncertain } from '../lib/ai/foodMapper';
import { todayISO } from '../lib/utils/dateHelpers';
import { haptics } from '../lib/utils/haptics';

interface ScanResult {
  id: string; name: string; icon: string; confidence: number;
  storage: StorageClass; shelfLife: number | null;
  quantity: number; unit: 'g' | 'ml' | 'piece';
  mappingMethod?: 'exact' | 'alias' | 'fuzzy';   // D.5 — drives confirmed/uncertain, not the confidence band
  suggestions?: string[];
}

/** Parse the `detections` param (Phase D output). Unknown/invalid payloads → [] — never a crash, never sample data. */
function parseDetections(raw: string | undefined): ScanResult[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    const out: ScanResult[] = [];
    for (const [i, row] of Array.from(arr.entries() as Iterable<any>) ) {
      const name = typeof row?.name === 'string' ? row.name : null;
      if (!name) continue;
      const confidence = typeof row?.confidence === 'number' ? row.confidence : 0.5;
      const storage: StorageClass = ['counter', 'fridge', 'freezer'].includes(row?.storage) ? row.storage : 'fridge';
      const unit = ['g', 'ml', 'piece'].includes(row?.unit) ? row.unit : 'g';
      const quantity = typeof row?.quantity === 'number' && row.quantity > 0 ? row.quantity : 500;
      const matched = FOOD_ITEMS.find((f) => f.slug === row?.slug || f.name.toLowerCase() === name.toLowerCase());
      const mappingMethod = ['exact', 'alias', 'fuzzy'].includes(row?.mappingMethod) ? row.mappingMethod : undefined;
      // D.5 — uncertain rows get up to 3 seed-similar suggestions (escape hatch rendered by the row)
      const uncertain = !(mappingMethod === 'exact' && confidence >= 0.5);
      const suggestionsRaw = Array.isArray(row?.suggestions) ? row.suggestions.filter((x: unknown) => typeof x === 'string') : undefined;
      const suggestions = suggestionsRaw ?? (uncertain ? getSuggestionsForUncertain(name, 3) : undefined);
      out.push({
        id: `det-${i}`,
        name: matched?.name ?? name,
        icon: foodIcon(matched?.slug),
        confidence,
        storage,
        shelfLife: null,
        quantity,
        unit,
        mappingMethod,
        suggestions: suggestions && suggestions.length > 0 ? suggestions : undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

/** quantity → stored number: grams (ml≈1 g), or the piece count itself for unit='piece'. */
function toStoredQuantity(quantity: number, unit: string, matchedUnit: string | undefined): number {
  if (unit === 'piece' || matchedUnit === 'piece') return Math.max(1, Math.round(quantity));
  return parseQuantityToGrams(`${quantity}${unit}`) ?? Math.max(0, Math.round(quantity));
}

const MUT = '#6B6B60';

// C.1 estimate for parsed detections — storage-aware, user's global caution applied. Freezer fallback mirrors saveEdit.
function seedShelfLifeInit(name: string, storage: StorageClass): number | null {
  const f = FOOD_ITEMS.find((i) => i.name.toLowerCase() === name.toLowerCase());
  if (!f) return null;
  const r = calculateShelfLife({ foodItem: f, storageMethod: storage, addedDate: todayISO(), userReduceDays: useAppStore.getState().defaultReduceDays });
  return r.baseShelfLifeDays == null ? null : r.shelfLifeDays;
}

export default function ScanResultsScreen() {
  const router = useRouter();
  const { imageUri, detections } = useLocalSearchParams<{ imageUri?: string; detections?: string }>();
  const [items, setItems] = useState<ScanResult[]>(() => parseDetections(detections).map((i) => ({ ...i, shelfLife: seedShelfLifeInit(i.name, i.storage) })));
  const [editId, setEditId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [snackVisible, setSnackVisible] = useState(false);
  const [snackMessage, setSnackMessage] = useState('Saved');
  const [submitted, setSubmitted] = useState(false);
  const globalReduceDays = useAppStore((st) => st.defaultReduceDays);

  const editing = items.find((i) => i.id === editId) ?? null;
  const [editName, setEditName] = useState('');
  const [editStorage, setEditStorage] = useState<StorageClass>('fridge');
  const [editQty, setEditQty] = useState(500);

  const openEdit = (item: ScanResult) => {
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
    setItems((list) => list.map((i) => (i.id === editId ? {
      ...i,
      name: editName,
      storage: editStorage,
      quantity: editQty,
      shelfLife: seedShelfLife(editName, editStorage),
      suggestions: undefined,
      confidence: Math.max(i.confidence, 0.8),
      mappingMethod: 'exact',
    } : i)));
    setEditId(null);
  };

  const removeItem = (id: string) => setItems((list) => list.filter((i) => i.id !== id));
  const pickSuggestion = (id: string, name: string) => setItems((list) => list.map((i) => (i.id === id ? { ...i, name, confidence: 0.9, mappingMethod: 'exact' as const, shelfLife: seedShelfLife(name, i.storage), suggestions: undefined } : i)));

  // D.5 — confirmed: mapper said exact AND confidence ≥ 0.5 sanity floor. Everything else is uncertain.
  const getItemDisplayState = (i: ScanResult): 'confirmed' | 'uncertain' =>
    i.mappingMethod === 'exact' && i.confidence >= 0.5 ? 'confirmed' : 'uncertain';
  const high = items.filter((i) => getItemDisplayState(i) === 'confirmed');
  const low = items.filter((i) => getItemDisplayState(i) === 'uncertain');

  const onAddAll = () => {
    if (submitted) return;
    haptics.light();   // E.3 — confirms the batch was processed
    // Phase C — real batch write: one inventoryStore.addItem per confirmed row (C.1 engine, addedVia: 'scan').
    let added = 0;
    for (const item of high) {
      const matched = FOOD_ITEMS.find((f) => f.name.toLowerCase() === item.name.toLowerCase());
      const id = useInventoryStore.getState().addItem({
        foodItemIdOrSlug: matched?.slug ?? null,
        name: item.name,
        quantityG: toStoredQuantity(item.quantity, item.unit, matched?.unit),
        storage: item.storage,
        addedVia: 'scan',
        userReduceDays: globalReduceDays,
      });
      if (id !== null) added += 1;
    }
    setSubmitted(true);
    setSnackVisible(true);
    setSnackMessage(`Added ${added} confirmed item${added === 1 ? '' : 's'} to your pantry`);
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
        <Appbar.BackAction onPress={() => safeGoBack(router)} />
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
            <Button mode="text" textColor="#2E7D32" onPress={() => router.replace('/manual-add')} style={{ alignSelf: 'flex-start' }}>
              None of these → type it
            </Button>
          </View>
        ) : null}

        <Button mode="text" textColor="#2E7D32" onPress={() => router.push('/manual-add')} style={{ alignSelf: 'flex-start' }}>
          + Add another item
        </Button>

        <Button mode="contained" style={{ backgroundColor: '#2E7D32' }} disabled={submitted || high.length === 0} onPress={onAddAll}>
          Add {high.length} confirmed item{high.length === 1 ? '' : 's'} to inventory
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
        {snackMessage}
      </Snackbar>
    </View>
  );
}
