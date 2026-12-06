/**
 * B.5 — Pantry. LIVE (Phase C.5): the list is inventoryStore.items (getActiveInventory —
 * urgency order, frozen last). Swipe left → Edit (quantity/storage; expiry recomputes from the
 * ORIGINAL added_date via the C.5 engine) + Remove (explicit confirm; hard delete — "added by
 * mistake"; it won't count anywhere). Swipe right / tap → B.9 OutcomeLogger; real writes via
 * inventoryStore.logOutcome (idempotent, store-verified) with a 5 s UNDO snackbar (UI-enforced).
 * "Still have" snoozes the reminder +2 days (muted_until); the item stays active; expiry is NOT
 * extended — the estimate stays conservative on purpose.
 * ₹ value shown in the snackbar only for kg-priced items (never for unit='piece' rows —
 * mass-derived value for piece-priced goods would be fiction).
 * Unknown lifetimes are shown as "check before use" — never as safe OR urgent.
 * Madurai framing removed — estimates are storage-class defaults, not location-adjusted.
 */
import { useMemo, useRef, useState } from 'react';
import { ScrollView, View, Pressable } from 'react-native';
import { Text, Appbar, SegmentedButtons, Searchbar, Snackbar, Button, Portal, Modal, IconButton } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { palette, spacing, radius } from '../../theme';
import { InventoryItem } from '../../components/inventory/InventoryItem';
import { EmptyState } from '../../components/common/EmptyState';
import { OutcomeLogger } from '../../components/inventory/OutcomeLogger';
import { useInventoryStore } from '../../stores/inventoryStore';
import { daysBetween, todayISO } from '../../lib/utils/dateHelpers';
import { foodIcon } from '../../lib/utils/foodIcons';
import type { StorageClass } from '../../types/food';
import type { OutcomeKind } from '../../types/inventory';
import type { InventoryItemWithDays } from '../../lib/database/queries';

const MUT = '#6B6B60';
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'expiring', label: 'Expiring' },
  { value: 'safe', label: 'Safe' },
  { value: 'frozen', label: 'Frozen' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

const SECTION_COLOR = { today: '#C62828', week: '#B26A00', good: '#2E7D32', frozen: '#1D6FA5', unknown: '#616161' } as const;
const fmtQty = (item: InventoryItemWithDays) =>
  item.unit === 'piece'
    ? `${Math.round(item.quantity_g)} pc`
    : item.quantity_g >= 1000
      ? `~${(item.quantity_g / 1000).toFixed(1)} kg`
      : `~${Math.round(item.quantity_g)} g`;

export default function InventoryScreen() {
  const router = useRouter();
  const items = useInventoryStore((st) => st.items);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [snack, setSnack] = useState<string | null>(null);
  const [outcomeFor, setOutcomeFor] = useState<InventoryItemWithDays | null>(null);
  const [editFor, setEditFor] = useState<InventoryItemWithDays | null>(null);
  const [removeFor, setRemoveFor] = useState<InventoryItemWithDays | null>(null);
  const [editQty, setEditQty] = useState(0);
  const [editStorage, setEditStorage] = useState<StorageClass>('fridge');
  const [undoInfo, setUndoInfo] = useState<{ outcomeId: number; label: string } | null>(null);
  const lastSheetOutcomeId = useRef<number | null>(null);
  const today = todayISO();

  const q = query.trim().toLowerCase();
  const tamilQ = query.trim();
  const searched = q
    ? items.filter((i) => i.name.toLowerCase().includes(q) || (i.name_tamil ?? '').includes(tamilQ))
    : items;

  const sections = useMemo(() => {
    const isFrozenRow = (i: InventoryItemWithDays) => i.storage_method === 'freezer';
    const show = (kind: 'expiring' | 'safe' | 'frozen' | 'unknown') => {
      if (filter === 'all') return true;
      if (filter === 'expiring') return kind === 'expiring';
      if (filter === 'safe') return kind === 'safe';
      if (filter === 'frozen') return kind === 'frozen';
      return false;
    };
    const tracked = searched.filter((i) => i.daysRemaining !== null && !isFrozenRow(i));
    const todayRows = show('expiring') ? tracked.filter((i) => (i.daysRemaining as number) <= 0) : [];
    const weekRows = show('expiring') ? tracked.filter((i) => (i.daysRemaining as number) >= 1 && (i.daysRemaining as number) <= 4) : [];
    const goodRows = show('safe') ? tracked.filter((i) => (i.daysRemaining as number) > 4) : [];
    const frozenRows = show('frozen') ? searched.filter(isFrozenRow) : [];
    const unknownRows = show('unknown') || filter === 'all' ? searched.filter((i) => i.daysRemaining === null && !isFrozenRow(i)) : [];
    return [
      { key: 'today', title: 'Use today', color: SECTION_COLOR.today, items: todayRows },
      { key: 'week', title: 'Use this week', color: SECTION_COLOR.week, items: weekRows },
      { key: 'good', title: 'Looking good', color: SECTION_COLOR.good, items: goodRows },
      { key: 'frozen', title: '❄️ Frozen', color: SECTION_COLOR.frozen, items: frozenRows },
      { key: 'unknown', title: 'Unknown — check before use', color: SECTION_COLOR.unknown, items: unknownRows },
    ].filter((s) => s.items.length > 0);
  }, [searched, filter]);

  // Piece-priced rows (unit='piece') store a count in quantity_g — value = count × per-piece price.
  // Mass-priced rows store grams — value = kg fraction × ₹/kg. Never mix the two.
  const estInrFor = (item: InventoryItemWithDays): number | null => {
    if (item.price_per_unit_inr == null) return null;
    return item.unit === 'piece'
      ? Math.round(item.quantity_g) * item.price_per_unit_inr
      : Math.round((item.quantity_g / 1000) * item.price_per_unit_inr);
  };

  /** Single write path for both row swipes and the B.9 sheet; `source` picks which snackbar owns the 5 s UNDO. */
  const handleOutcome = (item: InventoryItemWithDays, kind: OutcomeKind, source: 'row' | 'sheet') => {
    const res = useInventoryStore.getState().logOutcome(item.id, kind);
    if (!res) { setSnack('Not saved — database unavailable'); return; }
    if (res.alreadyLogged) { setSnack('Already recorded — nothing changed'); return; }
    const est = estInrFor(item);
    const estText = kind === 'used' && est != null ? ` · ~₹${est} (est.)` : '';
    if (source === 'row') {
      setUndoInfo({ outcomeId: res.outcomeId!, label: `${item.name} → ${kind} ✓${estText}` });
    } else {
      lastSheetOutcomeId.current = res.outcomeId;
      // The B.9 sheet renders its own 5 s snackbar (with UNDO); don't double up.
    }
  };

  const openEdit = (item: InventoryItemWithDays) => {
    setEditFor(item);
    setEditQty(item.quantity_g);
    setEditStorage(item.storage_method);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.Content title="Pantry" subtitle={`ரசோய் — ${items.length} item${items.length === 1 ? '' : 's'}`} titleStyle={{ color: palette.onSurface }} subtitleStyle={{ color: MUT }} />
        <Appbar.Action icon="magnify" color={MUT} onPress={() => setSearchOpen((v) => !v)} accessibilityLabel="Search pantry" />
        <Appbar.Action icon="plus" color={MUT} onPress={() => router.push('/manual-add')} accessibilityLabel="Add item" />
      </Appbar.Header>

      {searchOpen ? (
        <Searchbar placeholder="Search pantry (English or Tamil)" value={query} onChangeText={setQuery} style={{ marginHorizontal: spacing.md, marginBottom: spacing.xs }} accessibilityLabel="Search items" />
      ) : null}

      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedButtons value={filter} onValueChange={(v) => setFilter(v as Filter)} buttons={[...FILTERS]} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.xs }}>
        {sections.length === 0 ? (
          <EmptyState
            icon="📦"
            title={items.length === 0 ? 'Pantry is empty' : 'Nothing here'}
            body={q ? `Nothing matches “${query.trim()}”.` : items.length === 0 ? 'Add items as you shop — estimates start from then.' : 'Nothing in this view yet — try All.'}
            actionLabel="Add Items →"
            onAction={() => router.push('/manual-add')}
          />
        ) : (
          sections.map((section) => (
            <View key={section.key} style={{ gap: spacing.xs }}>
              <Text variant="labelLarge" style={{ color: section.color, textTransform: 'uppercase', marginTop: spacing.md }}>{section.title}</Text>
              {section.items.map((item) => (
                <InventoryItem
                  key={item.id}
                  icon={foodIcon(item.food_item_slug)}
                  name={item.name}
                  storage={item.storage_method}
                  addedDaysAgo={Math.max(0, daysBetween(item.added_date, today))}
                  quantity={fmtQty(item)}
                  daysLeft={item.daysRemaining}
                  onPress={() => setOutcomeFor(item)}
                  onOutcome={(kind) => handleOutcome(item, kind, 'row')}
                  onStillHave={() => handleOutcome(item, 'still_have', 'row')}
                  onEdit={() => openEdit(item)}
                  onRemove={() => setRemoveFor(item)}
                />
              ))}
            </View>
          ))
        )}

        {/* Footer — honest method line; location decision remains open */}
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: spacing.lg }}>
          <Text variant="labelSmall" style={{ color: MUT }}>Shelf-life estimates are storage-class defaults — not climate- or location-adjusted. </Text>
          <Button compact mode="text" textColor="#2E7D32" labelStyle={{ fontSize: 11 }} onPress={() => router.push('/settings')}>See method: Settings → Data Sources</Button>
        </View>
      </ScrollView>

      {/* B.9 — outcome sheet (real writes; 5 s UNDO rendered by the sheet itself) */}
      <OutcomeLogger
        visible={outcomeFor !== null}
        itemName={outcomeFor?.name ?? ''}
        estValueInr={outcomeFor ? estInrFor(outcomeFor) : null}
        onDismiss={() => setOutcomeFor(null)}
        onOutcome={(kind) => outcomeFor && handleOutcome(outcomeFor, kind, 'sheet')}
        onStillHave={() => outcomeFor && handleOutcome(outcomeFor, 'still_have', 'sheet')}
        onUndo={() => {
          const id = lastSheetOutcomeId.current;
          if (id != null && useInventoryStore.getState().undoOutcome(id)) { lastSheetOutcomeId.current = null; setSnack('Undone ✓'); }
          else setSnack('Nothing to undo');
        }}
      />

      {/* Edit item — storage + quantity only; expiry recomputes from ORIGINAL added_date (C.5) */}
      <Portal>
        <Modal visible={editFor !== null} onDismiss={() => setEditFor(null)} contentContainerStyle={{ margin: spacing.md, backgroundColor: '#FAFAF5', borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm }}>
          <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>Edit {editFor?.name}</Text>
          <Text variant="labelLarge" style={{ color: MUT }}>Storage</Text>
          <SegmentedButtons value={editStorage} onValueChange={(v) => setEditStorage(v as StorageClass)} buttons={[{ value: 'counter', label: 'Counter' }, { value: 'fridge', label: 'Fridge' }, { value: 'freezer', label: 'Freezer' }]} />
          <Text variant="labelLarge" style={{ color: MUT }}>{editFor?.unit === 'piece' ? 'Amount (pieces)' : 'Amount (grams)'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
            <IconButton icon="minus-circle-outline" onPress={() => setEditQty((q) => Math.max(0, q - (editFor?.unit === 'piece' ? 1 : 100)))} accessibilityLabel="Decrease amount" />
            <Text variant="titleLarge" style={{ color: '#1A1A1A', minWidth: 80, textAlign: 'center' }}>{editQty}{editFor?.unit === 'piece' ? ' pc' : ' g'}</Text>
            <IconButton icon="plus-circle-outline" onPress={() => setEditQty((q) => q + (editFor?.unit === 'piece' ? 1 : 100))} accessibilityLabel="Increase amount" />
          </View>
          <Text variant="labelSmall" style={{ color: MUT }}>Expiry recomputes from the day you added this item — not from today.</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm }}>
            <Button mode="text" textColor={MUT} onPress={() => setEditFor(null)}>Cancel</Button>
            <Button mode="contained" style={{ backgroundColor: '#2E7D32' }} onPress={() => {
              if (editFor) {
                const ok = useInventoryStore.getState().updateItem(editFor.id, { quantityG: editQty, storageMethod: editStorage });
                setSnack(ok ? 'Updated ✓' : 'Not saved — database unavailable');
              }
              setEditFor(null);
            }}>Save</Button>
          </View>
        </Modal>
      </Portal>

      {/* Remove — explicit hard delete ("added by mistake"); user confirms, per C.5 */}
      <Portal>
        <Modal visible={removeFor !== null} onDismiss={() => setRemoveFor(null)} contentContainerStyle={{ margin: spacing.md, backgroundColor: '#FAFAF5', borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm }}>
          <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>Remove “{removeFor?.name}”?</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>It will be deleted as if it was never added — it won’t count anywhere. This can’t be undone.</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm }}>
            <Button mode="text" textColor={MUT} onPress={() => setRemoveFor(null)}>Keep it</Button>
            <Button mode="text" textColor="#B3261E" onPress={() => {
              if (removeFor) {
                const ok = useInventoryStore.getState().removeItem(removeFor.id);
                setSnack(ok ? 'Removed ✓' : 'Not removed — database unavailable');
              }
              setRemoveFor(null);
            }}>Remove</Button>
          </View>
        </Modal>
      </Portal>

      <Snackbar visible={undoInfo !== null} onDismiss={() => setUndoInfo(null)} duration={5000} action={{ label: 'UNDO', onPress: () => { if (undoInfo) { void useInventoryStore.getState().undoOutcome(undoInfo.outcomeId); setUndoInfo(null); setSnack('Undone ✓'); } } }}>
        {undoInfo?.label ?? ''}
      </Snackbar>
      <Snackbar visible={snack !== null && undoInfo === null} onDismiss={() => setSnack(null)} duration={2500}>{snack ?? ''}</Snackbar>
    </View>
  );
}
