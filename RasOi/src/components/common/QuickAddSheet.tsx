/**
 * Phase B spec (B.6) + Phase C.1 — bottom sheet for Type-to-Add and taps on any food row.
 * Stepper increments by item type; shelf-life preview recalculates live via the C.1 engine
 * when storage, the user's own reduction (−1/−2 days), or the opt-in storage tip changes.
 * "Adjust?" expands the reduction control — user's judgment, never a hidden coefficient.
 * The storage-tip multiplier (×1.1–1.5, user-supplied heuristic) applies ONLY when the user
 * ticks "✅ Applied tip" — never automatically, always disclosed.
 * No seasonal/climate factor exists anywhere (the invented ×0.70/×0.75/×0.85/×1.00 tables
 * were withdrawn). nameTamil HIDDEN by default — E.4: unreviewed Tamil ships only after speaker sign-off
 * (TAMIL_NAMES_VERIFIED in lib/utils/constants.ts). The column stays; the UI omits it.
 * Persistence is Phase C; nothing writes here yet.
 */
import { useEffect, useState } from 'react';
import { View, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { Text, Button, Portal, Modal, SegmentedButtons, IconButton, Checkbox } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
import { TAMIL_NAMES_VERIFIED } from '../../lib/utils/constants';
import { useAppStore } from '../../stores/appStore';
import { calculateShelfLife } from '../../lib/engines/shelfLife';
import { todayISO } from '../../lib/utils/dateHelpers';
import type { StorageClass } from '../../types/food';

export interface QuickAddSheetItem {
  name: string;
  nameTamil?: string;
  icon: string;                     // emoji
  defaultStorage: StorageClass;
  step: number;                     // stepper increment (g / ml / piece)
  defaultQty: number;
  unitLabel: string;                // 'g' | 'ml' | 'piece'
  shelfLife: { counter: number | null; fridge: number | null; freezer: number | null };
  storageTip?: string;            // practical advice shown when present
  storageTipMultiplier?: number;  // user-supplied heuristic; only with "Applied tip"
}

export interface QuickAddSheetProps {
  item: QuickAddSheetItem | null;
  visible: boolean;
  onDismiss: () => void;
  onAdd: (entry: { storage: StorageClass; quantity: number; unit: string; userReduceDays: number; tipApplied: boolean }) => void;
  onAddAnother?: () => void;        // close sheet, clear item, refocus the search bar
}

const STORAGE_OPTIONS = [
  { value: 'counter', label: 'Counter' },
  { value: 'fridge', label: 'Fridge' },
  { value: 'freezer', label: 'Freezer' },
] as const;

export function QuickAddSheet({ item, visible, onDismiss, onAdd, onAddAnother }: QuickAddSheetProps) {
  const globalReduceDays = useAppStore((st) => st.defaultReduceDays);
  const [storage, setStorage] = useState<StorageClass>('fridge');
  const [qty, setQty] = useState(500);
  const [reduceDays, setReduceDays] = useState<0 | 1 | 2>(0);
  const [tipApplied, setTipApplied] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  // Controlled form reset: each newly opened sheet must start from the item's defaults, never from the previous item.
  /* eslint-disable react-hooks/set-state-in-effect -- resetting local form state on sheet open is the intended trigger, not a derived render value. */
  useEffect(() => {
    if (visible && item) {
      setStorage(item.defaultStorage);
      setQty(item.defaultQty);
      setReduceDays(globalReduceDays);   // global default; user can override per item
      setTipApplied(false);               // opt-in every time — never sticky
      setAdjustOpen(false);
    }
  }, [visible, item, globalReduceDays]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!item) return null;
  const qtyText = `${qty} ${item.unitLabel}`;

  const engine = calculateShelfLife({
    foodItem: {
      shelfLifeCounterDays: item.shelfLife.counter,
      shelfLifeFridgeDays: item.shelfLife.fridge,
      shelfLifeFreezerDays: item.shelfLife.freezer,
      storageTipMultiplier: item.storageTipMultiplier ?? null,
    },
    storageMethod: storage,
    addedDate: todayISO(),
    userReduceDays: reduceDays,
    tipApplied,
  });
  const unknown = engine.baseShelfLifeDays == null;
  const preview = unknown ? null : engine.shelfLifeDays;

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={{ margin: spacing.md }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: palette.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm }}>
            <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E2D8' }} />

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Text style={{ fontSize: 44 }}>{item.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={{ color: palette.onSurface }}>{item.name}</Text>
                {TAMIL_NAMES_VERIFIED && item.nameTamil ? <Text variant="labelSmall" style={{ color: palette.onSurfaceVariant }}>{item.nameTamil}</Text> : null}
              </View>
            </View>

            <Text variant="labelLarge" style={{ color: palette.onSurfaceVariant }}>Storage</Text>
            <SegmentedButtons value={storage} onValueChange={(v) => setStorage(v as StorageClass)} buttons={[...STORAGE_OPTIONS]} />

            <Text variant="labelLarge" style={{ color: palette.onSurfaceVariant }}>Amount</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
              <IconButton icon="minus-circle-outline" onPress={() => setQty((q) => Math.max(item.step, q - item.step))} accessibilityLabel="Decrease amount" />
              <Text variant="titleLarge" style={{ color: palette.onSurface, minWidth: 90, textAlign: 'center' }}>{qtyText}</Text>
              <IconButton icon="plus-circle-outline" onPress={() => setQty((q) => q + item.step)} accessibilityLabel="Increase amount" />
            </View>

            {item.storageTip ? (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs }}>
                <Text variant="bodyMedium" style={{ flex: 1, color: palette.onSurfaceVariant }}>💡 {item.storageTip}</Text>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: tipApplied }}
                  accessibilityLabel="I applied this tip"
                  onPress={() => setTipApplied((v) => !v)}
                  style={{ flexDirection: 'row', alignItems: 'center' }}
                >
                  <Checkbox status={tipApplied ? 'checked' : 'unchecked'} onPress={() => setTipApplied((v) => !v)} color="#2E7D32" />
                  <Text variant="labelLarge" style={{ color: tipApplied ? '#2E7D32' : palette.onSurfaceVariant }}>Applied tip</Text>
                </Pressable>
              </View>
            ) : null}
            {tipApplied && item.storageTipMultiplier ? (
              <Text variant="labelSmall" style={{ color: '#6B6B60' }}>
                ×{item.storageTipMultiplier} applied (est.) — a rough kitchen heuristic, not a measurement.
              </Text>
            ) : null}
            {engine.freezerFallback ? (
              <Text variant="labelSmall" style={{ color: '#6B6B60' }}>Freezer data not available for this item — counter estimate used.</Text>
            ) : null}

            <Text variant="labelLarge" style={{ color: palette.onSurfaceVariant }}>Estimated shelf life</Text>
            <Text variant="bodyMedium" style={{ color: palette.onSurface }}>
              {preview === null ? 'no estimate — check before use' : `~${preview % 1 === 0 ? preview : preview.toFixed(1)} day${preview === 1 ? '' : 's'} (est.)`}
            </Text>

            {/* Adjust? — user's own caution control (C.1); collapsed by default */}
            {!adjustOpen ? (
              <Pressable onPress={() => setAdjustOpen(true)} accessibilityRole="button" accessibilityLabel="Adjust shelf-life estimate" style={{ alignSelf: 'flex-start' }}>
                <Text variant="labelLarge" style={{ color: '#2E7D32' }}>Adjust?</Text>
              </Pressable>
            ) : (
              <View style={{ borderWidth: 1, borderColor: '#E2E2D8', borderRadius: radius.md, padding: spacing.sm, gap: spacing.xs }}>
                <Text variant="labelLarge" style={{ color: palette.onSurface }}>Shorter shelf life?</Text>
                <SegmentedButtons
                  value={String(reduceDays)}
                  onValueChange={(v) => setReduceDays(Number(v) as 0 | 1 | 2)}
                  buttons={[
                    { value: '0', label: 'Off' },
                    { value: '1', label: '−1 day' },
                    { value: '2', label: '−2 days' },
                  ]}
                />
                <Text variant="labelSmall" style={{ color: '#6B6B60' }}>
                  Use this in hot weather or monsoon. It&apos;s your judgment — we don&apos;t have reliable data for seasonal adjustment.
                </Text>
              </View>
            )}

            <Button mode="contained" style={{ backgroundColor: '#2E7D32', marginTop: spacing.xs }} onPress={() => onAdd({ storage, quantity: qty, unit: item.unitLabel, userReduceDays: reduceDays, tipApplied })}>
              Add to Pantry
            </Button>
            {onAddAnother ? (
              <Button mode="text" textColor="#2E7D32" onPress={onAddAnother}>+ Add another item</Button>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Portal>
  );
}
