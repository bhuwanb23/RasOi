/**
 * Phase B spec — one detected-item row (Scan Results, B.4). Presentation only.
 * COPY RULE (absolute): never say "confidence" or a percentage to the user.
 * Below 0.70 the row asks "Not sure about this one" and offers picker chips.
 * shelfLife=null → "no estimate — check before use" (never invented).
 */
import { View } from 'react-native';
import { Text, Surface, Chip, IconButton } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
import type { StorageClass } from '../../types/food';

export interface ScanResultItemProps {
  name: string;
  icon: string;                     // emoji
  confidence: number;               // 0.0 – 1.0 — drives UI state only, never shown as a number
  storage: StorageClass;
  shelfLife: number | null;         // days; null if unresolved
  quantity: number;
  unit: 'g' | 'ml' | 'piece';
  suggestions?: string[];           // shown when confidence < 0.70
  onSelectSuggestion?: (name: string) => void;
  onEdit: () => void;
  onRemove: () => void;
}

const STORAGE_META: Record<StorageClass, { emoji: string; label: string }> = {
  counter: { emoji: '🌡️', label: 'Counter' },
  fridge:  { emoji: '🧊', label: 'Fridge' },
  freezer: { emoji: '❄️', label: 'Freezer' },
};

export function ScanResultItem({ name, icon, confidence, storage, shelfLife, quantity, unit, suggestions, onSelectSuggestion, onEdit, onRemove }: ScanResultItemProps) {
  const lowConfidence = confidence < 0.7;
  const unitLabel = unit === 'piece' ? (quantity === 1 ? 'piece' : 'pieces') : unit;

  return (
    <Surface elevation={1} style={{ borderRadius: radius.md, padding: spacing.md, backgroundColor: palette.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <Text style={{ fontSize: 32, lineHeight: 36 }}>{lowConfidence ? '⚠️' : '✅'}</Text>
        <Text style={{ fontSize: 30, lineHeight: 34 }}>{icon}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="titleMedium" style={{ color: palette.onSurface, flex: 1 }} numberOfLines={1} onPress={onEdit}>{name}</Text>
            <IconButton icon="close" size={18} onPress={onRemove} accessibilityLabel="Remove item" />
          </View>
          <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>
            {STORAGE_META[storage].emoji} {STORAGE_META[storage].label}
            {shelfLife === null ? ' · no estimate — check before use' : ` · ~${shelfLife} day${shelfLife === 1 ? '' : 's'} (est.)`}
          </Text>
          <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>~{quantity}{unitLabel === 'g' || unitLabel === 'ml' ? unitLabel : ` ${unitLabel}`}</Text>
          {lowConfidence ? (
            <View style={{ marginTop: spacing.xs, gap: 4 }}>
              <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant, fontStyle: 'italic' }}>Not sure about this one. Tap to pick:</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                {(suggestions ?? []).map((s) => (
                  <Chip key={s} onPress={() => onSelectSuggestion?.(s)} style={{ backgroundColor: palette.primaryContainer }}>{s}</Chip>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Surface>
  );
}
