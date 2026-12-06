/**
 * B.7 — Cook Tonight. LIVE: recipeStore.suggestedRecipes (C.2 urgency-weighted, deterministic).
 * The 30 curated recipes always show, sorted by the disclosed score — nothing hidden.
 * "#1 BEST MATCH" shows only when the top score > 0. Weights are hand-tuned heuristics,
 * not empirically validated. AI card: shell → snackbar "Phase D"; never a false success claim.
 */
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Button, Card, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { palette, spacing } from '../../theme';
import { RecipeSuggestionCard } from '../../components/recipe/RecipeSuggestionCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useRecipeStore } from '../../stores/recipeStore';

const MUT = '#6B6B60';

export default function SuggestionsScreen() {
  const router = useRouter();
  const [snack, setSnack] = useState<string | null>(null);
  const suggestedRecipes = useRecipeStore((st) => st.suggestedRecipes);
  useEffect(() => { useRecipeStore.getState().calculateSuggestions(); }, []);
  const topScore = suggestedRecipes[0]?.score ?? 0;

  if (suggestedRecipes.length === 0) {
    return (
      <EmptyState
        icon="🍳"
        title="No matching recipes yet"
        body="Add some items to your pantry and we'll suggest what to cook."
        actionLabel="Add Items →"
        onAction={() => router.push('/manual-add')}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Cook Tonight" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }}>
        <Text variant="bodyLarge" style={{ color: MUT }}>Recipes that use your expiring items first.</Text>
        {topScore === 0 ? (
          <Text variant="bodyMedium" style={{ color: MUT }}>
            Nothing in your pantry is expiring right now — or your pantry is empty. Recipes shown for inspiration; add items to get matched.
          </Text>
        ) : null}

        {suggestedRecipes.map((r, idx) => (
          <RecipeSuggestionCard
            key={r.slug}
            id={idx + 1}
            name={r.recipeName}
            cookTime={r.cookTimeMinutes}
            isBestMatch={idx === 0 && r.score > 0}
            atRiskIngredients={r.atRiskIngredientsUsed}
            atRiskCount={r.atRiskIngredientsUsed.length}
            explanation={r.scoreExplanation}
            missingRequired={r.missingRequired}
            onPress={() => router.push(`/recipe/${r.slug}`)}
          />
        ))}

        {/* AI recipe card — always last; never implies the call works */}
        <Card mode="outlined" style={{ borderRadius: 16, borderStyle: 'dashed', borderColor: '#C8C8C0', backgroundColor: '#F5F5F0' }}>
          <Card.Content style={{ gap: spacing.xs, alignItems: 'flex-start' }}>
            <Text variant="titleMedium" style={{ color: palette.onSurface }}>✨ Ask AI for a recipe using your items</Text>
            <Text variant="labelSmall" style={{ color: MUT }}>Needs internet connection</Text>
            <Button mode="outlined" textColor="#2E7D32" style={{ borderColor: '#2E7D32', marginTop: spacing.xs }} onPress={() => setSnack('AI recipe generation connects in Phase D')}>
              Generate Recipe →
            </Button>
          </Card.Content>
        </Card>

        <Text variant="labelSmall" style={{ color: MUT }}>
          30 curated South Indian recipes. AI recipes via Gemini Flash. Recipe quality not verified.
        </Text>
      </ScrollView>

      <Snackbar visible={snack !== null} onDismiss={() => setSnack(null)} duration={3000}>{snack ?? ''}</Snackbar>
    </View>
  );
}
