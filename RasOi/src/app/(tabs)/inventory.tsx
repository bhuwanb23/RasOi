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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, SectionList, View, Animated, Easing } from 'react-native';
import { Text, Appbar, SegmentedButtons, Searchbar, Snackbar, Button, Portal, Modal, IconButton } from 'react-native-paper';
import { useFocusEffect, useRouter } from 'expo-router';
import { palette, spacing, radius } from '../../theme';
import { InventoryItem } from '../../components/inventory/InventoryItem';
import { EmptyState } from '../../components/common/EmptyState';
import { OutcomeLogger } from '../../components/inventory/OutcomeLogger';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { haptics } from '../../lib/utils/haptics';
import { daysBetween, todayISO } from '../../lib/utils/dateHelpers';
import { foodIcon } from '../../lib/utils/foodIcons';
import type { StorageClass } from '../../types/food';
import type { OutcomeKind } from '../../types/inventory';
import type { InventoryItemWithDays } from '../../lib/database/queries';
import { formatRupees } from '../../lib/utils/formatters';

/**
 * E.2 — per-row animator. Enter: if this row is the one just added (inventoryStore.lastAddedId),
 * it slides down + fades in once (≈220 ms). Exit: used/tossed outcomes slide the row out toward
 * the outcome actions (≈180 ms). Reduced motion → instant both ways.
 */
function RowAnimator({ itemId, exitingId, exitAnim, entering, onEnterDone, children }: {
  itemId: number;
  exitingId: number | null;
  exitAnim: Animated.Value;
  entering: boolean;
  onEnterDone: () => void;
  children: React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  // Stable animation object via useMemo — no ref read during render (React Compiler rule).
  // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only initial value; recreating on `entering` change would restart the animation.
  const enterAnim = useMemo(() => new Animated.Value(entering ? 0 : 1), []);
  useEffect(() => {
    if (!entering) return;
    if (reducedMotion) { enterAnim.setValue(1); onEnterDone(); return; }
    Animated.timing(enterAnim, { toValue: 1, duration: 220, easing: Easing.out(Easing.ease), useNativeDriver: true }).start(() => onEnterDone());
  }, [entering, reducedMotion, enterAnim, onEnterDone]);
  const enterStyle = entering
    ? { opacity: enterAnim, transform: [{ translateY: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }] }
    : undefined;
  const exitStyle = exitingId === itemId
    ? {
        transform: [{ translateX: exitAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 360] }) }],
        opacity: exitAnim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 0.6, 0] }),
      }
    : undefined;
  return (
    <Animated.View style={enterStyle}>
      <Animated.View style={exitStyle}>{children}</Animated.View>
    </Animated.View>
  );
}

const MUT = '#6B6B60';
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'expiring', label: 'Expiring' },
  { value: 'safe', label: 'Looking good' },  // E.8 — never the word "safe" about food
  { value: 'frozen', label: 'Frozen' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

/** ₹ estimate for the snackbar — module scope (pure) so memoized rows and stable callbacks can share it. */
const estInrFor = (item: InventoryItemWithDays): number | null => {
  if (item.price_per_unit_inr == null) return null;
  return item.unit === 'piece'
    ? Math.round(item.quantity_g) * item.price_per_unit_inr
    : Math.round((item.quantity_g / 1000) * item.price_per_unit_inr);
};

/** The honest method line — rendered as the list footer (and in the empty state). */
function MethodFooter() {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: spacing.lg }}>
      <Text variant="labelSmall" style={{ color: '#6B6B60' }}>Shelf-life estimates are storage-class defaults — not climate- or location-adjusted. </Text>
      <Button compact mode="text" textColor="#2E7D32" labelStyle={{ fontSize: 11 }} onPress={() => router.push('/settings')}>See method: Settings → Data Sources</Button>
    </View>
  );
}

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
  const lastAddedId = useInventoryStore((st) => st.lastAddedId);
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
  const reducedMotion = useReducedMotion();
  // E.2 — row exit animation. The row slides out (≈180 ms, native driver, toward the outcome
  // actions on the right) ONLY for outcomes that remove the item from the active list
  // (used / tossed). frozen / still_have / partial_used stay in the list — no animation.
  const [exitingId, setExitingId] = useState<number | null>(null);
  const exitAnim = useMemo(() => new Animated.Value(0), []);
  const exitPending = useRef<{ item: InventoryItemWithDays; kind: OutcomeKind; source: 'row' | 'sheet' } | null>(null);
  const today = todayISO();
  useEffect(() => () => useInventoryStore.getState().clearLastAdded(), []);
  useFocusEffect(useCallback(() => {
    useInventoryStore.getState().loadFromDB();
  }, []));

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

  // E.6 — sections for SectionList (sticky headers; stable identity for memoized rows)
  const listSections = useMemo(
    () => sections.map((sec) => ({ key: sec.key, title: sec.title, color: sec.color, data: sec.items })),
    [sections]
  );

  // Piece-priced rows (unit='piece') store a count in quantity_g — value = count × per-piece price.
  // Mass-priced rows store grams — value = kg fraction × ₹/kg. Never mix the two.

  /** The actual write + snackbar — called directly for staying-in-list outcomes, or from the exit animation's completion for used/tossed. */
  const finalizeOutcome = useCallback((item: InventoryItemWithDays, kind: OutcomeKind, source: 'row' | 'sheet') => {
    const res = useInventoryStore.getState().logOutcome(item.id, kind);
    if (!res) { setSnack('Not saved — database unavailable'); return; }   // E.1 rollback: row reappears (store resynced)
    if (res.alreadyLogged) { setSnack('Already recorded — nothing changed'); return; }
    const est = estInrFor(item);
    const estText = kind === 'used' && est != null ? ` · ~₹${formatRupees(est)} (est.)` : '';
    if (source === 'row') {
      setUndoInfo({ outcomeId: res.outcomeId!, label: `${item.name} → ${kind} ✓${estText}` });
    } else {
      lastSheetOutcomeId.current = res.outcomeId;
      // The B.9 sheet renders its own 5 s snackbar (with UNDO); don't double up.
    }
  }, []);

  /** Single entry for both row swipes and the B.9 sheet. `source` picks which snackbar owns the 5 s UNDO. */
  const handleOutcome = useCallback((item: InventoryItemWithDays, kind: OutcomeKind, source: 'row' | 'sheet') => {
    // E.3 — fire at tap moment. used = Success; frozen/still_have/tossed = Light (tossed is neutral — never error-ish).
    if (kind === 'used') haptics.success(); else haptics.light();
    const leavesList = kind === 'used' || kind === 'tossed';
    if (!leavesList || reducedMotion) { finalizeOutcome(item, kind, source); return; }
    exitPending.current = { item, kind, source };
    setExitingId(item.id);
    exitAnim.setValue(0);
    Animated.timing(exitAnim, { toValue: 1, duration: 180, easing: Easing.out(Easing.ease), useNativeDriver: true }).start(() => {
      const pending = exitPending.current;
      exitPending.current = null;
      setExitingId(null);
      if (pending) finalizeOutcome(pending.item, pending.kind, pending.source);
    });
  }, [reducedMotion, finalizeOutcome, exitAnim]);

  // E.6 — stable per-row callbacks, rebuilt only when handleOutcome changes.
  // (Rows still close over their own item for onPress; memoization of the row is the win.)
  const rowOutcomeHandlers = useMemo(() => {
    const map: Record<number, { onOutcome: (k: OutcomeKind) => void; onStillHave: () => void; onEdit: () => void; onRemove: () => void }> = {};
    for (const sec of listSections) {
      for (const it of sec.data) {
        map[it.id] = {
          onOutcome: (k) => handleOutcome(it, k, 'row'),
          onStillHave: () => handleOutcome(it, 'still_have', 'row'),
          onEdit: () => openEdit(it),
          onRemove: () => setRemoveFor(it),
        };
      }
    }
    return map;
  }, [listSections, handleOutcome]);

  const openEdit = (item: InventoryItemWithDays) => {
    setEditFor(item);
    setEditQty(item.quantity_g);
    setEditStorage(item.storage_method);
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: palette.forest }}>
        <Appbar.Content title="PANTRY" subtitle={`${items.length} item${items.length === 1 ? '' : 's'} on hand`} titleStyle={{ color: palette.chalk, fontWeight: '700', letterSpacing: 1 }} subtitleStyle={{ color: '#C6D8CB' }} />
        <Appbar.Action icon="magnify" color={palette.chalk} onPress={() => setSearchOpen((v) => !v)} accessibilityLabel="Search pantry" />
        <Appbar.Action icon="plus" color={palette.turmeric} onPress={() => router.push('/manual-add')} accessibilityLabel="Add item" />
      </Appbar.Header>

      {searchOpen ? (
        <Searchbar placeholder="Search pantry (English or Tamil)" value={query} onChangeText={setQuery} style={{ marginHorizontal: spacing.md, marginBottom: spacing.xs }} accessibilityLabel="Search items" />
      ) : null}

      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedButtons value={filter} onValueChange={(v) => setFilter(v as Filter)} buttons={[...FILTERS]} />
      </View>

      {sections.length === 0 ? (
        <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}>
          <EmptyState
            icon="📦"
            title={items.length === 0 ? 'Pantry is empty' : 'Nothing here'}
            body={q ? `Nothing matches “${query.trim()}”.` : items.length === 0 ? 'Add items as you shop — estimates start from then.' : 'Nothing in this view yet — try All.'}
            actionLabel="Add Items →"
            onAction={() => router.push('/manual-add')}
          />
          <MethodFooter />
        </ScrollView>
      ) : (
        // E.6 — SectionList: sticky section headers, bounded render window.
        // No getItemLayout: rows wrap on long names, so fixed heights would corrupt offsets (documenting the spec deviation).
        <SectionList
          sections={listSections}
          keyExtractor={(item) => `inv-${item.id}`}
          stickySectionHeadersEnabled
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={false}
          contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
          renderSectionHeader={({ section }) => (
            <Text variant="labelLarge" style={{ color: section.color, textTransform: 'uppercase', backgroundColor: '#FAFAF5', paddingVertical: spacing.xs }}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <RowAnimator
              itemId={item.id}
              exitingId={exitingId}
              exitAnim={exitAnim}
              entering={lastAddedId === item.id}
              onEnterDone={() => useInventoryStore.getState().clearLastAdded()}
            >
              <InventoryItem
                icon={foodIcon(item.food_item_slug)}
                name={item.name}
                storage={item.storage_method}
                addedDaysAgo={Math.max(0, daysBetween(item.added_date, today))}
                quantity={fmtQty(item)}
                daysLeft={item.daysRemaining}
                onPress={() => setOutcomeFor(item)}
                onOutcome={rowOutcomeHandlers[item.id].onOutcome}
                onStillHave={rowOutcomeHandlers[item.id].onStillHave}
                onEdit={rowOutcomeHandlers[item.id].onEdit}
                onRemove={rowOutcomeHandlers[item.id].onRemove}
              />
            </RowAnimator>
          )}
          ListFooterComponent={<MethodFooter />}
        />
      )}

      {/* B.9 — outcome sheet (real writes; 5 s UNDO rendered by the sheet itself) */}
      <OutcomeLogger
        visible={outcomeFor !== null}
        itemName={outcomeFor?.name ?? ''}
        estValueInr={outcomeFor ? estInrFor(outcomeFor) : null}
        onDismiss={() => setOutcomeFor(null)}
        onOutcome={(kind) => outcomeFor && handleOutcome(outcomeFor, kind, 'sheet')}
        onStillHave={() => outcomeFor && handleOutcome(outcomeFor, 'still_have', 'sheet')}
        onUndo={() => {
          haptics.medium();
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

      <Snackbar visible={undoInfo !== null} onDismiss={() => setUndoInfo(null)} duration={5000} action={{ label: 'UNDO', onPress: () => { haptics.medium(); if (undoInfo) { void useInventoryStore.getState().undoOutcome(undoInfo.outcomeId); setUndoInfo(null); setSnack('Undone ✓'); } } }}>
        {undoInfo?.label ?? ''}
      </Snackbar>
      <Snackbar visible={snack !== null && undoInfo === null} onDismiss={() => setSnack(null)} duration={2500}>{snack ?? ''}</Snackbar>
    </View>
  );
}
