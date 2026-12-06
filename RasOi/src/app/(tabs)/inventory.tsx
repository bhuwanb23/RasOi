/**
 * B.5 — Pantry. Full list, sorted by urgency (never alphabetical).
 * SHELL DATA — replaced by inventoryStore.items in Phase C (grep "SHELL DATA").
 * Section header colors are darkened spec tones (AA legibility).
 * Madurai framing from the spec footer removed — location is undecided;
 * estimates are storage-class defaults, NOT climate-adjusted.
 */
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, SegmentedButtons, Searchbar, Snackbar, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { palette, spacing } from '../../theme';
import { InventoryItem } from '../../components/inventory/InventoryItem';
import { EmptyState } from '../../components/common/EmptyState';
import { OutcomeLogger } from '../../components/inventory/OutcomeLogger';
import { FOOD_ITEMS } from '../../lib/data/foodItems';
import type { StorageClass } from '../../types/food';
import type { OutcomeKind } from '../../types/inventory';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace with inventoryStore.items in Phase C
// ═══════════════════════════════════════════════
interface ShellInventoryEntry {
  id: number; name: string; nameTamil: string; icon: string;
  storage: StorageClass; addedDaysAgo: number; quantity: string; daysLeft: number | null;
}
const SHELL_INVENTORY: ShellInventoryEntry[] = [
  { id: 1, name: 'Coriander', nameTamil: 'கொத்தமல்லி', icon: '🌿', storage: 'fridge',  addedDaysAgo: 3,  quantity: '~100g', daysLeft: 0 },
  { id: 2, name: 'Milk',      nameTamil: 'பால்',         icon: '🥛', storage: 'fridge',  addedDaysAgo: 2,  quantity: '~500ml', daysLeft: 0 },
  { id: 3, name: 'Tomato',    nameTamil: 'தக்காளி',       icon: '🍅', storage: 'fridge',  addedDaysAgo: 1,  quantity: '~500g', daysLeft: 2 },
  { id: 4, name: 'Toor Dal',  nameTamil: 'தூவர் பருப்பு', icon: '🫘', storage: 'fridge',  addedDaysAgo: 1,  quantity: '~500g', daysLeft: 3 },
  { id: 5, name: 'Onion',     nameTamil: 'வெங்காயம்',     icon: '🧅', storage: 'counter', addedDaysAgo: 5,  quantity: '~1kg',  daysLeft: 25 },
  { id: 6, name: 'Rice',      nameTamil: 'அரிசி',          icon: '🍚', storage: 'counter', addedDaysAgo: 10, quantity: '~5kg',  daysLeft: 170 },
  { id: 7, name: 'Beans',     nameTamil: 'பீன்ஸ்',         icon: '🫛', storage: 'freezer', addedDaysAgo: 7,  quantity: '~250g', daysLeft: null },
];
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const MUT = '#6B6B60';
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'expiring', label: 'Expiring' },
  { value: 'safe', label: 'Safe' },
  { value: 'frozen', label: 'Frozen' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

const SECTION_COLOR = { today: '#C62828', week: '#B26A00', good: '#2E7D32', frozen: '#1D6FA5' } as const;

export default function InventoryScreen() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [snack, setSnack] = useState<string | null>(null);
  const [outcomeFor, setOutcomeFor] = useState<ShellInventoryEntry | null>(null);

  const q = query.trim().toLowerCase();
  const searched = q
    ? SHELL_INVENTORY.filter((i) => i.name.toLowerCase().includes(q) || i.nameTamil.includes(query.trim()))
    : SHELL_INVENTORY;

  const sections = useMemo(() => {
    const show = (kind: 'expiring' | 'safe' | 'frozen') => filter === 'all' || filter === kind;
    const frozen = show('frozen') ? searched.filter((i) => i.daysLeft === null) : [];
    const today = show('expiring') ? searched.filter((i) => i.daysLeft !== null && i.daysLeft <= 0) : [];
    const week = show('expiring') ? searched.filter((i) => i.daysLeft !== null && i.daysLeft >= 1 && i.daysLeft <= 4) : [];
    const good = show('safe') ? searched.filter((i) => i.daysLeft !== null && i.daysLeft > 4) : [];
    return [
      { key: 'today', title: 'Use today', color: SECTION_COLOR.today, items: today },
      { key: 'week', title: 'Use this week', color: SECTION_COLOR.week, items: week },
      { key: 'good', title: 'Looking good', color: SECTION_COLOR.good, items: good },
      { key: 'frozen', title: '❄️ Frozen', color: SECTION_COLOR.frozen, items: frozen },
    ].filter((s) => s.items.length > 0);
  }, [searched, filter]);

  const onOutcome = (_id: number, kind: OutcomeKind) => setSnack(`${kind === 'used' ? 'Used' : kind === 'frozen' ? 'Frozen' : 'Tossed'} ✓ (demo — not saved yet; Phase C wires the write)`);
  const onStillHave = (_id: number) => setSnack('Still have it — reminder snoozed +2 days (demo; Phase C wires this)');

  // Rough shell estimate for the UNDO snackbar ("~₹N (est.)") — kg items only, seed prices only.
  const shellEstInr = (item: ShellInventoryEntry): number | null => {
    const m = /([\d.]+)\s*(kg|g|ml|l)/i.exec(item.quantity);
    if (!m) return null;
    let qty = parseFloat(m[1]);
    const unit = m[2].toLowerCase();
    const seed = FOOD_ITEMS.find((f) => f.name.toLowerCase() === item.name.toLowerCase());
    if (!seed) return null;
    if (unit === 'g') qty /= 1000;
    else if (unit === 'ml') qty /= 1000;
    else if (unit === 'l') qty = qty; // treat litres ~ kg for milk — demo-grade, flagged
    return Math.max(0, Math.round(qty * seed.pricePerUnitInr));
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.Content title="Pantry" subtitle={`ரசோய் — ${SHELL_INVENTORY.length} items`} titleStyle={{ color: palette.onSurface }} subtitleStyle={{ color: MUT }} />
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
            title="Nothing here"
            body={q ? `Nothing matches “${query.trim()}”.` : 'Nothing in this view yet — try All.'}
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
                  icon={item.icon}
                  onPress={() => setOutcomeFor(item)}
                  name={item.name}
                  storage={item.storage}
                  addedDaysAgo={item.addedDaysAgo}
                  quantity={item.quantity}
                  daysLeft={item.daysLeft}
                  onOutcome={(kind) => onOutcome(item.id, kind)}
                  onStillHave={() => onStillHave(item.id)}
                  onEdit={() => setSnack('Demo shell — editing lands in Phase C')}
                  onRemove={() => setSnack('Demo shell — removing lands in Phase C')}
                />
              ))}
            </View>
          ))
        )}

        {/* Footer — honest method line; Madurai framing intentionally removed */}
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: spacing.lg }}>
          <Text variant="labelSmall" style={{ color: MUT }}>Shelf-life estimates are storage-class defaults — not climate- or location-adjusted. </Text>
          <Button compact mode="text" textColor="#2E7D32" labelStyle={{ fontSize: 11 }} onPress={() => router.push('/settings')}>See method: Settings → Data Sources</Button>
        </View>
      </ScrollView>

      <OutcomeLogger
        visible={outcomeFor !== null}
        itemName={outcomeFor?.name ?? ''}
        estValueInr={outcomeFor ? shellEstInr(outcomeFor) : null}
        onDismiss={() => setOutcomeFor(null)}
        onOutcome={(kind) => outcomeFor && onOutcome(outcomeFor.id, kind)}
        onStillHave={() => outcomeFor && onStillHave(outcomeFor.id)}
        onUndo={() => setSnack('Undo — nothing was written in this demo shell (Phase C reverses the log)')}
      />
      <Snackbar visible={snack !== null} onDismiss={() => setSnack(null)} duration={2500}>{snack ?? ''}</Snackbar>
    </View>
  );
}
