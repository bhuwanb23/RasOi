import { ScrollView, View } from 'react-native';
import { Text, Divider, Chip, Button, Surface } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RECIPES } from '../../lib/data/recipes';
import { useInventory } from '../../hooks/useInventory';
import { IngredientChip } from '../../components/recipe/IngredientChip';
import { EmptyState } from '../../components/common/EmptyState';
import { palette, spacing, radius } from '../../theme';
import { daysBetween, todayISO } from '../../lib/utils/dateHelpers';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const recipe = RECIPES.find((r) => r.slug === id);
  const { items } = useInventory();
  const pantryIds = new Set(items.map((i) => i.food_item_slug).filter(Boolean) as string[]);
  const atRiskIds = new Set(items.filter((i) => i.estimated_expiry && daysBetween(todayISO(), i.estimated_expiry) <= 4).map((i) => i.food_item_slug).filter(Boolean) as string[]);

  if (!recipe) {
    return <EmptyState icon="chef-hat" title="Recipe not found" actionLabel="All recipes" onAction={() => router.replace('/recipe/suggestions')} />;
  }
  const present = recipe.ingredients.filter((i) => i.foodItemId && pantryIds.has(i.foodItemId)).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      <Text variant="headlineSmall" style={{ color: palette.onSurface }}>{recipe.name}</Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
        <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>{recipe.timeMin} min · serves {recipe.servings}</Text>
        {recipe.vegetarian ? <Chip compact style={{ backgroundColor: palette.urgencySafeBg }}>Veg</Chip> : <Chip compact style={{ backgroundColor: palette.urgencyCriticalBg }}>Egg/Meat</Chip>}
      </View>

      <Text variant="titleMedium" style={{ color: palette.onSurface }}>Ingredients <Text style={{ color: palette.onSurfaceVariant }}>({present}/{recipe.ingredients.filter(i=>i.required).length} required in pantry)</Text></Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {recipe.ingredients.map((ing, idx) => (
          <IngredientChip key={idx} name={`${ing.name} — ${ing.qty}`} atRisk={!!ing.foodItemId && atRiskIds.has(ing.foodItemId)} />
        ))}
      </View>

      <Divider />
      <Text variant="titleMedium" style={{ color: palette.onSurface }}>Steps</Text>
      {recipe.steps.map((s, i) => (
        <Surface key={i} elevation={0} style={{ borderRadius: radius.md, padding: spacing.sm, backgroundColor: palette.surfaceVariant }}>
          <Text variant="bodyMedium" style={{ color: palette.onSurface }}>{i + 1}. {s}</Text>
        </Surface>
      ))}

      <Button mode="contained" icon="check-circle" onPress={() => router.replace('/(tabs)/inventory')}>Cooked — log it from Pantry</Button>
    </ScrollView>
  );
}
