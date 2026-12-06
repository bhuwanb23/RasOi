/**
 * B.8 — Recipe Detail. Full recipe, clear provenance, pantry-match section first.
 * Recipe content comes from the curated seed (real data). The pantry overlay
 * (urgency/daysLeft/qty needed) is SHELL DATA — Phase C replaces it with the
 * inventory query. Hides sections with nothing to show; additive framing only.
 */
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Chip, Button, Snackbar } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RECIPES } from '../../lib/data/recipes';
import { palette, spacing, radius } from '../../theme';
import { EmptyState } from '../../components/common/EmptyState';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace with the inventory query in Phase C
// ═══════════════════════════════════════════════
interface PantryMatch { name: string; qty: string; daysLeft: number; urgency: 'critical' | 'warning' }
const SHELL_PANTRY_MATCHES: Record<string, { difficulty: string; matches: PantryMatch[] }> = {
  'coriander-chutney': {
    difficulty: 'Easy',
    matches: [
      { name: 'Coriander', qty: '~100g', daysLeft: 0, urgency: 'critical' },
      { name: 'Coconut',   qty: '~50g',  daysLeft: 3, urgency: 'warning' },
    ],
  },
  'tomato-rasam': {
    difficulty: 'Easy',
    matches: [{ name: 'Tomato', qty: '~150g', daysLeft: 2, urgency: 'warning' }],
  },
  'curd-rice': {
    difficulty: 'Easy',
    matches: [
      { name: 'Cooked rice', qty: '~200g', daysLeft: 0, urgency: 'critical' },
      { name: 'Curd',        qty: '~150g', daysLeft: 0, urgency: 'critical' },
    ],
  },
};
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const MUT = '#6B6B60';
const URGENCY_STYLE = { critical: { dot: '#F44336', text: '#C62828', label: 'use today (est.)' }, warning: { dot: '#FF9800', text: '#B26A00', label: null as string | null } };

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [snack, setSnack] = useState<string | null>(null);

  const recipe = RECIPES.find((r) => r.slug === id);
  if (!recipe) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FAFAF5', justifyContent: 'center' }}>
        <EmptyState icon="👨‍🍳" title="Recipe not found" body="That recipe is not in our list — it may have been renamed." actionLabel="All recipes" onAction={() => router.replace('/recipe/suggestions')} />
      </View>
    );
  }

  const overlay = SHELL_PANTRY_MATCHES[recipe.slug];
  const pantryNames = new Set((overlay?.matches ?? []).map((m) => m.name.toLowerCase()));
  const alsoNeed = recipe.ingredients.filter((i) => !pantryNames.has(i.name.toLowerCase()));

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={recipe.name} titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }}>
        {/* Chips row */}
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Chip compact style={{ backgroundColor: '#F5F5F0' }}>⏱️ {recipe.timeMin} min</Chip>
          {overlay ? <Chip compact style={{ backgroundColor: '#F5F5F0' }}>🍳 {overlay.difficulty}</Chip> : null}
          {recipe.vegetarian ? <Chip compact style={{ backgroundColor: '#C8E6C9' }}><Text style={{ color: '#2E7D32', fontSize: 12 }}>Veg</Text></Chip> : <Chip compact style={{ backgroundColor: '#FFE082' }}><Text style={{ color: '#5C4100', fontSize: 12 }}>Not veg</Text></Chip>}
        </View>

        {/* Uses from your pantry — hidden entirely when nothing matches */}
        {overlay && overlay.matches.length > 0 ? (
          <View style={{ gap: spacing.xs }}>
            <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: '#2E7D32' }}>Uses from your pantry</Text>
            <View style={{ backgroundColor: palette.surface, borderRadius: radius.md, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md, gap: spacing.sm }}>
              {overlay.matches.map((m) => {
                const u = URGENCY_STYLE[m.urgency];
                return (
                  <View key={m.name} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: u.dot }} />
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyLarge" style={{ color: palette.onSurface }}>{m.name}</Text>
                      <Text variant="labelSmall" style={{ color: u.text }}>{m.daysLeft <= 0 ? u.label : `~${m.daysLeft} days left (est.)`}</Text>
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

        <Button mode="contained" style={{ backgroundColor: '#2E7D32' }} onPress={() => setSnack('Great! 🎉 (demo — Phase C wires the inventory write)')}>
          I cooked this! 🎉
        </Button>

        <Text variant="labelSmall" style={{ color: MUT, textAlign: 'center' }}>Source: RasOi curated recipe</Text>
      </ScrollView>

      <Snackbar visible={snack !== null} onDismiss={() => setSnack(null)} duration={5000}>{snack ?? ''}</Snackbar>
    </View>
  );
}
