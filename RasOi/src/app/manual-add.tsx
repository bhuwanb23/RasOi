import { useState } from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons, List } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { searchFoodItems } from '../lib/database/queries';
import { useSQLiteContext } from 'expo-sqlite';
import { useInventoryStore } from '../stores/inventoryStore';
import { parseQuantityToGrams } from '../lib/utils/unitConversions';
import { palette, spacing } from '../theme';

const STORAGE_OPTIONS = [
  { value: 'counter', label: 'Counter' },
  { value: 'fridge', label: 'Fridge' },
  { value: 'freezer', label: 'Freezer' },
] as const;

export default function ManualAddScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const addItem = useInventoryStore((s) => s.addItem);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<{ id: number; name: string; unit: string } | null>(null);
  const [quantity, setQuantity] = useState('');
  const [storage, setStorage] = useState<'counter' | 'fridge' | 'freezer'>('fridge');
  const suggestions = query.trim().length >= 1 && !selected ? searchFoodItems(db, query.trim()) : [];

  const submit = (foodItemId: number | null, name: string) => {
    const qtyG = parseQuantityToGrams(quantity) ?? 500; // 500 g default = documented estimate, shown as ≈g
    addItem({ foodItemIdOrSlug: foodItemId, name, quantityG: qtyG, storage, addedVia: 'manual' });
    router.replace('/(tabs)/inventory');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }} keyboardShouldPersistTaps="handled">
        <TextInput
          mode="outlined" label="What do you have?" placeholder="coriander, tomato, rice…"
          value={query}
          onChangeText={(t) => { setQuery(t); setSelected(null); }}
          autoFocus accessibilityHint="Type a food, pick the match, choose storage"
        />

        {!selected && suggestions.length > 0 && (
          <View>
            {suggestions.map((s) => (
              <List.Item key={s.id} title={s.name} description={`est. ₹${s.price_per_unit_inr}/${s.unit}`}
                onPress={() => { setSelected(s); setQuery(s.name); }}
                left={(p) => <List.Icon {...p} icon="food-apple-outline" />} />
            ))}
          </View>
        )}

        <SegmentedButtons
          value={storage}
          onValueChange={(v) => setStorage(v as typeof storage)}
          buttons={[...STORAGE_OPTIONS]}
        />

        <TextInput mode="outlined" label="Quantity" placeholder="250 g · 2 bunches · 1 L" value={quantity} onChangeText={setQuantity} keyboardType="default" />

        <Button mode="contained" icon="check" disabled={query.trim().length === 0}
          onPress={() => submit(selected?.id ?? null, selected?.name ?? query.trim())}>
          Add to pantry
        </Button>
        <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>Free-text is fine — items not in our list still work, they just show no price/CO₂e estimate.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
