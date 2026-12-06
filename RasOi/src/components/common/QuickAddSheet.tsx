/**
 * Phase B spec (B.6) — bottom sheet for Type-to-Add and taps on any food row.
 * Stepper increments by item type; shelf-life preview recalculates live from seed
 * lifetimes when storage changes (NO multipliers exist — note "Summer adjustment"
 * is intentionally absent; it was never real).
 * nameTamil shown small/secondary — unreviewed Tamil, flagged.
 * Persistence is Phase C; nothing writes here.
 */
import { useEffect, useState } from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Button, Portal, Modal, SegmentedButtons, IconButton } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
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
}

export interface QuickAddSheetProps {
  item: QuickAddSheetItem | null;
  visible: boolean;
  onDismiss: () => void;
  onAdd: (entry: { storage: StorageClass; quantity: number; unit: string }) => void;
  onAddAnother?: () => void;        // close sheet, clear item, refocus the search bar
}

const STORAGE_OPTIONS = [
  { value: 'counter', label: 'Counter' },
  { value: 'fridge', label: 'Fridge' },
  { value: 'freezer', label: 'Freezer' },
] as const;

export function QuickAddSheet({ item, visible, onDismiss, onAdd, onAddAnother }: QuickAddSheetProps) {
  const [storage, setStorage] = useState<StorageClass>('fridge');
  const [qty, setQty] = useState(500);

  useEffect(() => {
    if (visible && item) {
      setStorage(item.defaultStorage);
      setQty(item.defaultQty);
    }
  }, [visible, item]);

  if (!item) return null;
  const preview = item.shelfLife[storage];
  const qtyText = `${qty} ${item.unitLabel}`;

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
                {item.nameTamil ? <Text variant="labelSmall" style={{ color: palette.onSurfaceVariant }}>{item.nameTamil}</Text> : null}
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

            <Text variant="labelLarge" style={{ color: palette.onSurfaceVariant }}>Estimated shelf life</Text>
            <Text variant="bodyMedium" style={{ color: palette.onSurface }}>
              {preview === null ? 'no estimate — check before use' : `~${preview} day${preview === 1 ? '' : 's'} (est.)`}
            </Text>

            <Button mode="contained" style={{ backgroundColor: '#2E7D32', marginTop: spacing.xs }} onPress={() => onAdd({ storage, quantity: qty, unit: item.unitLabel })}>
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
