/**
 * B.6 — Type-to-Add. First-class add path — not a fallback, not apologized for.
 * "Add Items" is the screen title, period. Sections cover the 50-item seed.
 * SHELL DATA: recently-added chips + sheet writes are demo-shell — no DB write yet
 * (Phase C routes through inventoryStore.addItem).
 */
import { useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Searchbar, List, Card, Chip, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { spacing } from '../theme';
import { FOOD_ITEMS } from '../lib/data/foodItems';
import { foodIcon } from '../lib/utils/foodIcons';
import { QuickAddSheet, type QuickAddSheetItem } from '../components/common/QuickAddSheet';
import type { StorageClass } from '../types/food';
import { useAppStore } from '../stores/appStore';

// SHELL DATA — recently-added chips (Phase C reads recents from SQLite)
const SHELL_RECENTLY_ADDED = ['tomato', 'milk', 'coriander-leaves'];
// SHELL DATA END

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
  const [query, setQuery] = useState('');
  const [sheetItem, setSheetItem] = useState<QuickAddSheetItem | null>(null);
  const [snack, setSnack] = useState<string | null>(null);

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

  const onAdd = ({ quantity, unit }: { storage: StorageClass; quantity: number; unit: string }) => {
    // Shell: nothing is persisted — Phase C does the real inventoryStore.addItem write.
    setSnack(`${sheetItem?.name ?? 'Item'} added ✓ (demo — not saved yet)`);
    setSheetItem(null);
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
        description={f.nameTamil ?? undefined}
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
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Add Items" titleStyle={{ color: '#1A1A1A' }} />
      </Appbar.Header>

      <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xs }}>
        <Searchbar ref={searchRef} autoFocus placeholder="Search (English or Tamil)" value={query} onChangeText={setQuery} accessibilityLabel="Search food items" />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.xs }} keyboardShouldPersistTaps="handled">
        {!q && SHELL_RECENTLY_ADDED.length > 0 ? (
          <>
            <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Recently added</List.Subheader>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.md, gap: spacing.xs }}>
              {SHELL_RECENTLY_ADDED.map((slug) => {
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
    </View>
  );
}
