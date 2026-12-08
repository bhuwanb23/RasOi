/**
 * B.8 — Recipe Detail. Full recipe, clear provenance, pantry-match section first.
 * Recipe content comes from the curated seed (real data). The pantry overlay is LIVE (Phase C):
 * recipe ingredients with a food_item_id slug are matched against active inventory rows
 * (earliest expiry first) via inventoryStore; "I cooked this!" records the cook through
 * recipeStore.markRecipeCooked (history row + 'used' outcomes, repeat-penalty input for C.2).
 * Hides sections with nothing to show; additive framing only. No invented difficulty labels —
 * there is no difficulty data in the model.
 */
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Chip, Button, Snackbar } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { safeGoBack } from '../../lib/utils/navigation';
import { RECIPES } from '../../lib/data/recipes';
import { palette, spacing, radius } from '../../theme';
import { EmptyState } from '../../components/common/EmptyState';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useRecipeStore } from '../../stores/recipeStore';

const MUT = '#6B6B60';
const URGENCY_STYLE = {
  critical: { dot: '#F44336', text: '#C62828', label: 'use today (est.)' },
  warning: { dot: '#FF9800', text: '#B26A00', label: null as string | null },
  unknown: { dot: '#9E9E9E', text: '#616161', label: 'check before use' },
};

export default function RecipeDetailScreen() {
  const { id, suggested } = useLocalSearchParams<{ id: string; suggested?: string }>();
  const router = useRouter();
  const [snack, setSnack] = useState<string | null>(null);

  const items = useInventoryStore((st) => st.items);
  useEffect(() => { useInventoryStore.getState().loadFromDB(); }, []);

  const recipe = RECIPES.find((r) => r.slug === id) ?? null;

  // Live pantry overlay — match recipe ingredient slugs to active inventory rows (earliest expiry first).
  // Hooks must run unconditionally: the early return for unknown slugs happens below.
  const matches = useMemo(() => {
    if (!recipe) return [];
    const out: Array<{ key: string; name: string; qty: string; daysLeft: number | null; foodItemId: number; urgency: 'critical' | 'warning' | 'unknown' }> = [];
    const earliest = [...items].sort((a, b) => (a.estimated_expiry ?? '9999').localeCompare(b.estimated_expiry ?? '9999'));
    recipe.ingredients.forEach((ing, idx) => {
      if (!ing.foodItemId) return;
      const row = earliest.find((i) => i.food_item_slug === ing.foodItemId && i.food_item_id != null);
      if (!row) return;
      const daysLeft = row.daysRemaining;
      const urgency = daysLeft === null ? 'unknown' : daysLeft <= 0 ? 'critical' : 'warning';
      out.push({ key: `${ing.foodItemId}-${idx}`, name: row.name, qty: ing.qty, daysLeft, foodItemId: row.food_item_id as number, urgency });
    });
    return out;
  }, [items, recipe]);

  const matchedSlugs = new Set((recipe?.ingredients ?? []).filter((ing) => ing.foodItemId && matches.some((m) => m.key.startsWith(`${ing.foodItemId}-`))).map((ing) => ing.foodItemId as string));
  const alsoNeed = (recipe?.ingredients ?? []).filter((ing) => ing.foodItemId == null || !matchedSlugs.has(ing.foodItemId));

  if (!recipe) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FAFAF5', justifyContent: 'center' }}>
        <EmptyState icon="👨‍🍳" title="Recipe not found" body="That recipe is not in our list — it may have been renamed." actionLabel="All recipes" onAction={() => router.replace('/recipe/suggestions')} />
      </View>
    );
  }

  const onCooked = () => {
    try {
      useRecipeStore.getState().markRecipeCooked({
        recipeSlug: recipe.slug,
        ingredientsUsed: matches.map((m) => ({ foodItemId: m.foodItemId, name: m.name })),
        wasSuggested: suggested === '1',
      });
      const n = matches.length;
      setSnack(n > 0 ? `Great! 🎉 Cooked — logged ${n} pantry item${n === 1 ? '' : 's'} as used.` : 'Great! 🎉 Cooked — history saved. Nothing in your pantry matched, so no items changed.');
    } catch (err) {
      console.warn('[recipe] markRecipeCooked failed', err);
      setSnack('Could not save the cook — please try again.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => safeGoBack(router)} />
        <Appbar.Content title={recipe.name} titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }}>
        {/* Chips row — no invented difficulty: there is no difficulty data in the recipe model */}
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Chip compact style={{ backgroundColor: '#F5F5F0' }}>⏱️ {recipe.timeMin} min</Chip>
          <Chip compact style={{ backgroundColor: '#F5F5F0' }}>🍽️ serves {recipe.servings}</Chip>
          {recipe.vegetarian ? <Chip compact style={{ backgroundColor: '#C8E6C9' }}><Text style={{ color: '#2E7D32', fontSize: 12 }}>Veg</Text></Chip> : <Chip compact style={{ backgroundColor: '#FFE082' }}><Text style={{ color: '#5C4100', fontSize: 12 }}>Not veg</Text></Chip>}
        </View>

        {/* Uses from your pantry — hidden entirely when nothing matches */}
        {matches.length > 0 ? (
          <View style={{ gap: spacing.xs }}>
            <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: '#2E7D32' }}>Uses from your pantry</Text>
            <View style={{ backgroundColor: palette.surface, borderRadius: radius.md, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md, gap: spacing.sm }}>
              {matches.map((m) => {
                const u = URGENCY_STYLE[m.urgency];
                return (
                  <View key={m.key} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: u.dot }} />
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyLarge" style={{ color: palette.onSurface }}>{m.name}</Text>
                      <Text variant="labelSmall" style={{ color: u.text }}>{m.daysLeft === null ? u.label : m.daysLeft <= 0 ? u.label : `~${m.daysLeft} days left (est.)`}</Text>
                    </View>
                    <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>{m.qty}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* You'll also need — hidden entirely when everything is accounted for */}
        {alsoNeed.length > 0 ? (
          <View style={{ gap: spacing.xs }}>
            <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: MUT }}>You&apos;ll also need</Text>
            <View style={{ backgroundColor: palette.surface, borderRadius: radius.md, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md, gap: spacing.xs }}>
              {alsoNeed.map((ing) => (
                <Text key={ing.name} variant="bodyLarge" style={{ color: palette.onSurface }}>• {ing.name} — {ing.qty}</Text>
              ))}
            </View>
          </View>
        ) : null}

        {/* Steps */}
        <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: MUT }}>Steps</Text>
        <View style={{ gap: spacing.sm }}>
          {recipe.steps.map((step, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: spacing.sm, backgroundColor: palette.surface, borderRadius: radius.md, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md }}>
              <Text variant="titleMedium" style={{ color: '#2E7D32', minWidth: 24 }}>{i + 1}.</Text>
              <Text variant="bodyLarge" style={{ color: palette.onSurface, flex: 1, lineHeight: 24 }}>{step}</Text>
            </View>
          ))}
        </View>

        <Button mode="contained" style={{ backgroundColor: '#2E7D32' }} onPress={onCooked}>
          I cooked this! 🎉
        </Button>

        <Text variant="labelSmall" style={{ color: MUT, textAlign: 'center' }}>Source: RasOi curated recipe</Text>
      </ScrollView>

      <Snackbar visible={snack !== null} onDismiss={() => setSnack(null)} duration={5000}>{snack ?? ''}</Snackbar>
    </View>
  );
}
