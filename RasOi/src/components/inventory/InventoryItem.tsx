/**
 * Phase B spec — one inventory row. Swipe gestures reveal actions.
 * Swipe left → Edit + Remove. Swipe right → outcome buttons (Used / Frozen / Still have / Tossed) — wired to real writes in Phase C.5/B.5.
 * Quantity always prefixed "~". The spec props are extended with the optional action
 * callbacks the revealed buttons need (onEdit/onRemove/onOutcome) — documented deviation.
 * Wired at the screen layer (inventoryStore) in Phase C — this component stays presentation-only.
 */
import { View, Pressable } from 'react-native';
import { memo } from 'react';
import { Text, Surface } from 'react-native-paper';
import Swipeable, { SwipeDirection } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, spacing, radius } from '../../theme';
import { UrgencyChip } from '../common/UrgencyChip';
import { haptics } from '../../lib/utils/haptics';
import type { StorageClass } from '../../types/food';
import type { OutcomeKind } from '../../types/inventory';

export interface InventoryItemProps {
  icon: string;
  name: string;
  storage: StorageClass;
  addedDaysAgo: number;
  quantity: string;                     // always prefixed "~"
  daysLeft: number | null;
  onSwipeLeft?: () => void;             // fired when the Edit/Remove side opens
  onSwipeRight?: () => void;            // fired when the outcome side opens
  onEdit?: () => void;
  onRemove?: () => void;
  onOutcome?: (kind: OutcomeKind) => void;
  onStillHave?: () => void;
  onPress?: () => void;
}

const STORAGE_META: Record<StorageClass, { emoji: string; label: string }> = {
  counter: { emoji: '🌡️', label: 'Counter' },
  fridge:  { emoji: '🧊', label: 'Fridge' },
  freezer: { emoji: '❄️', label: 'Freezer' },
};

export const InventoryItem = memo(function InventoryItem({ icon, name, storage, addedDaysAgo, quantity, daysLeft, onSwipeLeft, onSwipeRight, onEdit, onRemove, onOutcome, onStillHave, onPress }: InventoryItemProps) {
  const storageMeta = STORAGE_META[storage];
  const addedLabel = addedDaysAgo <= 0 ? 'added today' : addedDaysAgo === 1 ? 'added 1d ago' : `added ${addedDaysAgo}d ago`;

  const renderLeftActions = () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Edit item" onPress={onEdit} style={{ alignItems: 'center', padding: spacing.sm }}>
        <MaterialCommunityIcons name="pencil" size={22} color="#7A3E00" />
        <Text style={{ fontSize: 11, color: '#7A3E00' }}>Edit</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Remove item" onPress={onRemove} style={{ alignItems: 'center', padding: spacing.sm }}>
        <MaterialCommunityIcons name="delete-outline" size={22} color="#6B6B60" />
        <Text style={{ fontSize: 11, color: '#6B6B60' }}>Remove</Text>
      </Pressable>
    </View>
  );

  // Spec B.5: Used (#E8F5E9) · Freeze (#E3F2FD) · Still have (#FFF8E1) · Tossed (#F5F5F5 grey, NEVER red)
  const outcomeButton = (emoji: string, label: string, bg: string, onPress?: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ backgroundColor: bg, alignItems: 'center', justifyContent: 'center', padding: spacing.sm, width: 64, borderRadius: 8 }}>
      <Text style={{ fontSize: 20 }}>{emoji}</Text>
      <Text style={{ fontSize: 10, color: '#1A1A1A' }}>{label}</Text>
    </Pressable>
  );
  const renderRightActions = () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.xs }}>
      {outcomeButton('✅', 'Used', '#E8F5E9', () => onOutcome?.('used'))}
      {outcomeButton('🧊', 'Freeze', '#E3F2FD', () => onOutcome?.('frozen'))}
      {outcomeButton('📦', 'Still have', '#FFF8E1', onStillHave)}
      {outcomeButton('🗑️', 'Tossed', '#F5F5F5', () => onOutcome?.('tossed'))}
    </View>
  );

  return (
    <Swipeable
      renderLeftActions={onEdit || onRemove ? renderLeftActions : undefined}
      renderRightActions={onOutcome || onStillHave ? renderRightActions : undefined}
      onSwipeableWillOpen={() => haptics.light()}   // E.3 — swipe crossed the threshold (before release)
      onSwipeableOpen={(dir) => { if (dir === SwipeDirection.LEFT) onSwipeLeft?.(); else onSwipeRight?.(); }}
    >
      <Surface elevation={1} style={{ borderRadius: radius.md, padding: spacing.md, marginVertical: spacing.xs, backgroundColor: palette.surface }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${name} — log what happened`} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, opacity: pressed ? 0.85 : 1 })}>
          <Text style={{ fontSize: 26 }}>{icon}</Text>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ color: palette.onSurface }} numberOfLines={1}>{name}</Text>
            <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>{storageMeta.emoji} {storageMeta.label} · {addedLabel}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text variant="labelLarge" style={{ color: palette.onSurface }}>{quantity}</Text>
            <UrgencyChip daysLeft={daysLeft} size="sm" />
          </View>
        </Pressable>
      </Surface>
    </Swipeable>
  );
});
