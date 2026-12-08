/**
 * B.6 — Type-to-Add. First-class add path — not a fallback, not apologized for.
 * "Add Items" is the screen title, period. Sections cover the 50-item seed.
 * LIVE (Phase C): adds through inventoryStore.addItem (C.1 estimate); recently-added chips
 * are derived from the newest inventory rows — never a hardcoded list.
 * Piece-priced rows (unit='piece': eggs, coconut, idli/chapati leftovers) store the COUNT in
 * quantity_g — grams are meaningless for those; the C.1 engine never sees quantity, only storage class.
 */
import { useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Searchbar, List, Card, Chip, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { safeGoBack } from '../lib/utils/navigation';
import { spacing } from '../theme';
import { FOOD_ITEMS } from '../lib/data/foodItems';
import { foodIcon } from '../lib/utils/foodIcons';
import { QuickAddSheet, type QuickAddSheetItem } from '../components/common/QuickAddSheet';
import type { StorageClass } from '../types/food';
import { useAppStore } from '../stores/appStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { TAMIL_NAMES_VERIFIED } from '../lib/utils/constants';
import { haptics } from '../lib/utils/haptics';
import { parseQuantityToGrams } from '../lib/utils/unitConversions';

const MUT = '#6B6B60';

// Stepper increments per item type (B.6 spec table)
const specFor = (slug: string, category: string): { step: number; defaultQty: number; unitLabel: string } => {
  if (slug === 'eggs') return { step: 1, defaultQty: 6, unitLabel: 'piece' };
  if (slug === 'milk' || slug === 'curd') return { step: 250, defaultQty: 500, unitLabel: 'ml' };
  if (category === 'cooked') return { step: 100, defaultQty: 300, unitLabel: 'g' };
  if (['staple', 'dairy', 'protein'].includes(category)) return { step: 250, defaultQty: 500, unitLabel: 'g' };
  return { step: 100, defaultQty: 500, unitLabel: 'g' }; // vegetables, fruits
};

// Category heuristics win where obvious; otherwise the Settings default (B.12) applies.
const defaultStorageFor = (slug: string, category: string, fallback: StorageClass): StorageClass => {
  if (['staple'].includes(category) && slug !== 'idli-batter' && slug !== 'coconut-oil') return 'counter';
  if (slug === 'raw-rice' || slug === 'wheat-flour' || slug === 'jaggery') return 'counter';
  return fallback;
};

const GROUPS: Array<{ title: string; items: typeof FOOD_ITEMS }> = [
  { title: 'VEGETABLES', items: FOOD_ITEMS.filter((i) => ['vegetable', 'spice'].includes(i.category) || i.slug === 'coconut') },
  { title: 'FRUITS', items: FOOD_ITEMS.filter((i) => i.category === 'fruit' || i.slug === 'lemon') },
  { title: 'STAPLES', items: FOOD_ITEMS.filter((i) => ['staple', 'dairy', 'protein'].includes(i.category)) },
  { title: 'COOKED DISHES', items: FOOD_ITEMS.filter((i) => i.category === 'cooked') },
];

export default function ManualAddScreen() {
  const router = useRouter();
  const defaultStorageSetting = useAppStore((st) => st.defaultStorage);
  const searchRef = useRef<any>(null);
  const inventoryItems = useInventoryStore((st) => st.items); // already newest-first by added_date
  const recentlyAdded = [...new Set(inventoryItems.map((i) => i.food_item_slug).filter((x): x is string => !!x))].slice(0, 8);
  const [query, setQuery] = useState('');
  const [sheetItem, setSheetItem] = useState<QuickAddSheetItem | null>(null);
  const [snack, setSnack] = useState<string | null>(null);
  // E.5 row 5 — same seed item added today → warn (never block); 'Add anyway' completes the add.
  const [dupConfirm, setDupConfirm] = useState<{ name: string; args: AddArgs } | null>(null);

  const q = query.trim().toLowerCase();
  const searchResults = useMemo(
    () => (q ? FOOD_ITEMS.filter((i) => i.name.toLowerCase().includes(q) || (i.nameTamil ?? '').includes(query.trim())) : []),
    [q, query]
  );

  const openSheet = (slug: string) => {
    const f = FOOD_ITEMS.find((i) => i.slug === slug);
    if (!f) return;
    const spec = specFor(f.slug, f.category);
    setSheetItem({
      name: f.name,
      nameTamil: f.nameTamil,
      icon: foodIcon(f.slug),
      defaultStorage: defaultStorageFor(f.slug, f.category, defaultStorageSetting),
      storageTip: f.storageTip,
      storageTipMultiplier: f.storageTipMultiplier,
      step: spec.step,
      defaultQty: spec.defaultQty,
      unitLabel: spec.unitLabel,
      shelfLife: { counter: f.shelfLifeCounterDays, fridge: f.shelfLifeFridgeDays, freezer: f.shelfLifeFreezerDays },
    });
  };

  type AddArgs = { storage: StorageClass; quantity: number; unit: string; userReduceDays: number; tipApplied: boolean };

  const addDirect = ({ storage, quantity, unit, userReduceDays, tipApplied }: AddArgs) => {
    const item = sheetItem;
    if (!item) { setSnack('Not added — try again'); return; }
    const f = FOOD_ITEMS.find((x) => x.name === item.name);
    // ml ≈ 1 g (water-based). unit='piece' rows store the count itself — grams are meaningless there.
    const quantityG =
      unit === 'piece' || (f != null && f.unit === 'piece')
        ? Math.max(1, Math.round(quantity))
        : parseQuantityToGrams(`${quantity}${unit}`) ?? Math.max(0, Math.round(quantity));
    const id = useInventoryStore.getState().addItem({
      foodItemIdOrSlug: f?.slug ?? null,
      name: item.name,
      quantityG,
      storage,                    // C.1 estimates from storage class only — never from quantity
      addedVia: 'manual',
      userReduceDays,
      tipApplied,
    });
    if (id === null) { setSnack('Not saved — database unavailable'); setSheetItem(null); return; }
    haptics.light();   // E.3 — item added (light confirmation)
    setSnack(`${item.name} added ✓ — estimate set from today`);
    setSheetItem(null);
  };

  const onAdd = (args: AddArgs) => {
    const item = sheetItem;
    if (!item) { setSnack('Not added — try again'); return; }
    const f = FOOD_ITEMS.find((x) => x.name === item.name);
    if (f && useInventoryStore.getState().hasActiveAddedToday(f.slug)) {
      setDupConfirm({ name: f.name, args });   // warn, never block
      return;
    }
    addDirect(args);
  };

  const onAddAnother = () => {
    setSheetItem(null);
    setQuery('');
    searchRef.current?.focus?.();
  };

  const renderRow = (slug: string) => {
    const f = FOOD_ITEMS.find((i) => i.slug === slug)!;
    return (
      <List.Item
        key={f.slug}
        title={f.name}
        description={TAMIL_NAMES_VERIFIED ? (f.nameTamil ?? undefined) : undefined}   // E.4 — unreviewed Tamil hidden by default
        descriptionStyle={{ color: MUT }}
        left={() => <Text style={{ fontSize: 22, alignSelf: 'center' }}>{foodIcon(f.slug)}</Text>}
        right={(p) => <List.Icon {...p} icon="chevron-right" />}
        onPress={() => openSheet(f.slug)}
      />
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => safeGoBack(router)} />
        <Appbar.Content title="Add Items" titleStyle={{ color: '#1A1A1A' }} />
      </Appbar.Header>

      <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xs }}>
        <Searchbar ref={searchRef} autoFocus placeholder="Search (English or Tamil)" value={query} onChangeText={setQuery} accessibilityLabel="Search food items" />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.xs }} keyboardShouldPersistTaps="handled">
        {!q && recentlyAdded.length > 0 ? (
          <>
            <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Recently added</List.Subheader>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.md, gap: spacing.xs }}>
              {recentlyAdded.map((slug) => {
                const f = FOOD_ITEMS.find((i) => i.slug === slug);
                return f ? <Chip key={slug} icon={() => <Text>{foodIcon(slug)}</Text>} onPress={() => openSheet(slug)}>{f.name}</Chip> : null;
              })}
            </ScrollView>
          </>
        ) : null}

        {q ? (
          <>
            <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Results</List.Subheader>
            <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: '#E2E2D8' }}>
              {searchResults.length > 0 ? searchResults.map((f) => renderRow(f.slug)) : (
                <Text variant="bodyMedium" style={{ color: MUT, padding: spacing.md }}>Nothing matches “{query.trim()}”. More items are coming soon.</Text>
              )}
            </Card>
          </>
        ) : (
          GROUPS.map((group) => (
            <View key={group.title}>
              <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>{group.title}</List.Subheader>
              <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: '#E2E2D8' }}>
                {group.items.map((f) => renderRow(f.slug))}
              </Card>
            </View>
          ))
        )}

        <Text variant="bodySmall" style={{ color: MUT, paddingHorizontal: spacing.md, marginTop: spacing.sm }}>
          Can&apos;t find your item? We cover 50 common kitchen items. More coming soon.
        </Text>
      </ScrollView>

      <QuickAddSheet
        item={sheetItem}
        visible={sheetItem !== null}
        onDismiss={() => setSheetItem(null)}
        onAdd={onAdd}
        onAddAnother={onAddAnother}
      />
      <Snackbar visible={snack !== null} onDismiss={() => setSnack(null)} duration={3500}>{snack ?? ''}</Snackbar>
      <Snackbar visible={dupConfirm !== null} onDismiss={() => setDupConfirm(null)} duration={6000}
        action={{ label: 'Add anyway', onPress: () => { const d = dupConfirm; setDupConfirm(null); if (d) addDirect(d.args); } }}>
        {`“${dupConfirm?.name ?? ''}” was already added today. Add another?`}
      </Snackbar>
    </View>
  );
}
