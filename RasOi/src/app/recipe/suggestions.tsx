/**
 * B.7 — Cook Tonight. Recipes that use your expiring items first.
 * SHELL DATA — replaced by recipeStore.suggestedRecipes in Phase C
 * (Phase C wires SCORE = Σ (1/daysLeft) × matchCount).
 * AI card: shell → snackbar "Phase D"; never a false success claim.
 * Copy rule: urgency colors on at-risk ingredient text; no other claims.
 */
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Button, Card, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { palette, spacing } from '../../theme';
import { RecipeSuggestionCard } from '../../components/recipe/RecipeSuggestionCard';
import { EmptyState } from '../../components/common/EmptyState';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace with recipeStore.suggestedRecipes in Phase C
// ═══════════════════════════════════════════════
const SHELL_RECIPES = [
  { slug: 'coriander-chutney', name: 'Coriander Chutney', cookTime: 15, isBestMatch: true,
    atRiskIngredients: [
      { name: 'Coriander', daysLeft: 0, urgency: 'critical' },
      { name: 'Coconut',   daysLeft: 3, urgency: 'warning'  },
    ], atRiskCount: 2 },
  { slug: 'tomato-rasam', name: 'Tomato Rasam', cookTime: 20, isBestMatch: false,
    atRiskIngredients: [{ name: 'Tomato', daysLeft: 2, urgency: 'warning' }],
    atRiskCount: 1 },
  { slug: 'curd-rice', name: 'Curd Rice', cookTime: 5, isBestMatch: false,
    atRiskIngredients: [{ name: 'Curd', daysLeft: 0, urgency: 'critical' }],
    atRiskCount: 1 },
];
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const MUT = '#6B6B60';

export default function SuggestionsScreen() {
  const router = useRouter();
  const [snack, setSnack] = useState<string | null>(null);

  if (SHELL_RECIPES.length === 0) {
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

        {SHELL_RECIPES.map((r, idx) => (
          <RecipeSuggestionCard
            key={r.slug}
            id={idx + 1}
            name={r.name}
            cookTime={r.cookTime}
            isBestMatch={r.isBestMatch}
            atRiskIngredients={r.atRiskIngredients}
            atRiskCount={r.atRiskCount}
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
