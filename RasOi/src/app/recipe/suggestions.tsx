import { ScrollView } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useRecipeSuggestions } from '../../hooks/useRecipeSuggestions';
import { useInventory } from '../../hooks/useInventory';
import { RecipeCard } from '../../components/recipe/RecipeCard';
import { EmptyState } from '../../components/common/EmptyState';
import { palette, spacing } from '../../theme';
import { daysBetween, todayISO } from '../../lib/utils/dateHelpers';

export default function SuggestionsScreen() {
  const router = useRouter();
  const { suggestions } = useRecipeSuggestions();
  const { items } = useInventory();
  const atRisk = items.filter((i) => i.estimated_expiry && daysBetween(todayISO(), i.estimated_expiry) <= 4).length;

  if (items.length === 0) {
    return <EmptyState icon="chef-hat" title="Pantry is empty" body="Add a few ingredients first — suggestions come from what you actually have." actionLabel="Add an item" onAction={() => router.push('/manual-add')} />;
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}>
      <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>
        Scoring lands in Phase C — until then, sensible defaults. {atRisk > 0 ? `${atRisk} use-soon item(s) in your pantry.` : ''}
      </Text>
      {suggestions.map((r) => (
        <RecipeCard key={r.slug} recipe={r} onPress={() => router.push(`/recipe/${r.slug}`)} />
      ))}
    </ScrollView>
  );
}
