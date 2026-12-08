/**
 * B.7 — Cook Tonight. LIVE: recipeStore.suggestedRecipes (C.2 urgency-weighted, deterministic).
 * The 30 curated recipes always show, sorted by the disclosed score — nothing hidden.
 * "#1 BEST MATCH" shows only when the top score > 0. Weights are hand-tuned heuristics,
 * not empirically validated.
 * D.6 — AI card renders ONLY when isGeminiEnabled() (default false): explicit tap, 1 call / 5 min,
 * ≤3 per session, ≤10 per day, 24 h SQLite cache; failures show an inline error + the curated list;
 * never a false success claim, never auto-called, never in the demo path.
 */
import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, View } from 'react-native';
import { Text, Appbar, Button, Card } from 'react-native-paper';
import { useFocusEffect, useRouter } from 'expo-router';
import { safeGoBack } from '../../lib/utils/navigation';
import { palette, spacing } from '../../theme';
import { RecipeSuggestionCard } from '../../components/recipe/RecipeSuggestionCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useRecipeStore } from '../../stores/recipeStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { isGeminiEnabled } from '../../lib/ai/aiConfig';
import { generateRecipeFromExpiring, geminiBlockReason, geminiCooldownRemainingMs } from '../../lib/ai/geminiService';
import type { Recipe } from '../../types/recipe';
import type { ScoredRecipe } from '../../types/engine';

const MUT = '#6B6B60';

export default function SuggestionsScreen() {
  const router = useRouter();
  const suggestedRecipes = useRecipeStore((st) => st.suggestedRecipes);
  useFocusEffect(useCallback(() => {
    useInventoryStore.getState().loadFromDB();
    useRecipeStore.getState().calculateSuggestions();
  }, []));
  const topScore = suggestedRecipes[0]?.score ?? 0;

  // D.6 — optional Gemini extra. Never automatic; only an explicit tap reaches the network.
  const scrollRef = useRef<ComponentRef<typeof FlatList<ScoredRecipe>>>(null);
  const inventoryItems = useInventoryStore((st) => st.items);
  const expiringItems = useMemo(
    () => inventoryItems
      .filter((i) => i.daysRemaining != null && i.daysRemaining <= 7)
      .slice()
      .sort((a, b) => (a.daysRemaining ?? 99) - (b.daysRemaining ?? 99))
      .slice(0, 5)
      .map((i) => ({ name: i.name, daysLeft: Math.max(0, i.daysRemaining ?? 0) })),
    [inventoryItems]
  );
  const [aiBusy, setAiBusy] = useState(false);
  const [aiResult, setAiResult] = useState<Recipe | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const geminiEnabled = isGeminiEnabled();
  const blockReason = geminiEnabled ? geminiBlockReason() : null; // re-evaluated on each render
  const cooldownMin = Math.ceil(geminiCooldownRemainingMs() / 60000);
  // E.6 — stable per-card onPress, rebuilt only when the suggestion list identity changes.
  const recipePressHandlers = useMemo(() => {
    const map: Record<string, () => void> = {};
    for (const r of suggestedRecipes) {
      map[r.slug] = () => router.push({ pathname: '/recipe/[id]', params: { id: r.slug, suggested: '1' } });
    }
    return map;
  }, [suggestedRecipes, router]);

  const handleAskAI = useCallback(async () => {
    setAiBusy(true);
    setAiError(null);
    setAiResult(null);
    try {
      const recipe = await generateRecipeFromExpiring(expiringItems);
      if (recipe) setAiResult(recipe);
      else setAiError("Could not generate a recipe right now.");
    } catch {
      setAiError("Could not generate a recipe right now.");
    } finally {
      setAiBusy(false);
    }
  }, [expiringItems]);

  if (suggestedRecipes.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
        <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
          <Appbar.BackAction onPress={() => safeGoBack(router)} />
          <Appbar.Content title="Cook Tonight" titleStyle={{ color: palette.onSurface }} />
        </Appbar.Header>
        <EmptyState
          icon="🍳"
          title="No matching recipes yet"
          body="Add some items to your pantry and we'll suggest what to cook."
          actionLabel="Add Items →"
          onAction={() => router.push('/manual-add')}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => safeGoBack(router)} />
        <Appbar.Content title="Cook Tonight" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

        <FlatList
          ref={scrollRef}
          data={suggestedRecipes}
          keyExtractor={(r) => r.slug}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={false}
          contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md }}
          ListHeaderComponent={
            <View style={{ gap: spacing.md }}>
              <Text variant="bodyLarge" style={{ color: MUT }}>Recipes that use your expiring items first.</Text>
              {topScore === 0 ? (
                <Text variant="bodyMedium" style={{ color: MUT }}>
                  Nothing in your pantry is expiring right now — or your pantry is empty. Recipes shown for inspiration; add items to get matched.
                </Text>
              ) : null}
            </View>
          }
          renderItem={({ item: r, index: idx }) => (
            <RecipeSuggestionCard
              id={idx + 1}
              name={r.recipeName}
              cookTime={r.cookTimeMinutes}
              isBestMatch={idx === 0 && r.score > 0}
              atRiskIngredients={r.atRiskIngredientsUsed}
              atRiskCount={r.atRiskIngredientsUsed.length}
              explanation={r.scoreExplanation}
              missingRequired={r.missingRequired}
              onPress={recipePressHandlers[r.slug]}
            />
          )}
          ListFooterComponent={
            <View style={{ gap: spacing.md }}>
        {/* D.6 — AI recipe card. Hidden entirely unless isGeminiEnabled(). Binding rules:
            never auto-called, never in the demo path, always labelled AI-generated + not verified,
            the 30 curated recipes above are the product and always work offline. */}
        {geminiEnabled ? (
          <Card mode="outlined" style={{ borderRadius: 16, borderStyle: 'dashed', borderColor: '#C8C8C0', backgroundColor: '#F5F5F0' }}>
            <Card.Content style={{ gap: spacing.xs, alignItems: 'flex-start', alignSelf: 'stretch' }}>
              <Text variant="titleMedium" style={{ color: palette.onSurface }}>✨ Ask AI for a recipe using your items</Text>
              <Text variant="labelSmall" style={{ color: MUT }}>Needs internet · AI-generated · not verified by a chef</Text>

              {aiResult ? (
                <View style={{ gap: spacing.xs, alignSelf: 'stretch' }}>
                  <Text variant="titleMedium" style={{ color: palette.onSurface }}>{aiResult.name}</Text>
                  <Text variant="labelSmall" style={{ color: MUT }}>~{aiResult.timeMin} min · AI-generated · not verified by a chef</Text>
                  <Text variant="bodySmall" style={{ color: '#1A1A1A' }} numberOfLines={1} ellipsizeMode="tail">
                    {aiResult.ingredients.map((ing) => `${ing.qty} ${ing.name}`).join(' · ')}
                  </Text>
                  <View style={{ gap: 2 }}>
                    {aiResult.steps.map((step, idx) => (
                      <Text key={idx} variant="bodyMedium" style={{ color: '#1A1A1A' }}>{idx + 1}. {step}</Text>
                    ))}
                  </View>
                  <Text variant="labelSmall" style={{ color: MUT }}>Source: Generated by Gemini Flash · AI-generated · not verified by a chef</Text>
                  <Button mode="text" compact textColor="#2E7D32" onPress={() => setAiResult(null)}>Ask again</Button>
                </View>
              ) : (
                <View style={{ gap: spacing.xs, alignItems: 'flex-start' }}>
                  <Button mode="outlined" textColor="#2E7D32" style={{ borderColor: '#2E7D32', marginTop: spacing.xs }}
                    loading={aiBusy} disabled={aiBusy || blockReason !== null || expiringItems.length === 0}
                    onPress={handleAskAI}>
                    Generate Recipe →
                  </Button>
                  {blockReason === 'cooldown' ? <Text variant="labelSmall" style={{ color: MUT }}>Try again in {cooldownMin} min</Text> : null}
                  {blockReason === 'session-cap' ? <Text variant="labelSmall" style={{ color: MUT }}>Session limit reached (3). The built-in recipes above still work.</Text> : null}
                  {blockReason === 'daily-cap' ? <Text variant="labelSmall" style={{ color: MUT }}>Today&apos;s limit reached. The built-in recipes above still work.</Text> : null}
                  {blockReason === 'no-key' ? <Text variant="labelSmall" style={{ color: MUT }}>Needs a configured Gemini API key. The built-in recipes above still work.</Text> : null}
                  {blockReason === null && expiringItems.length === 0 ? <Text variant="labelSmall" style={{ color: MUT }}>Nothing expiring soon — add items first.</Text> : null}
                  {aiError ? (
                    <View style={{ gap: spacing.xs }}>
                      <Text variant="bodyMedium" style={{ color: '#B3261E' }}>⚠️ Couldn&apos;t generate a recipe right now.</Text>
                      <Text variant="bodyMedium" style={{ color: MUT }}>Browse our 30 built-in recipes instead.</Text>
                      <Button mode="text" compact textColor="#2E7D32" onPress={() => { setAiError(null); scrollRef.current?.scrollToOffset({ offset: 0, animated: true }); }}>
                        Browse Recipes ↑
                      </Button>
                    </View>
                  ) : null}
                </View>
              )}
            </Card.Content>
          </Card>
        ) : null}

              <Text variant="labelSmall" style={{ color: MUT }}>
                30 curated South Indian recipes. AI recipes via Gemini Flash. Recipe quality not verified.
              </Text>
            </View>
          }
        />

    </View>
  );
}
