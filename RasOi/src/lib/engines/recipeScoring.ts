/**
 * C.2 — Recipe Scoring Engine (Phase C). Pure TypeScript, deterministic, explainable.
 * Spec corrections vs the supplied C.2 text (each documented in decision-log "latest, 15"):
 *  - The supplied `ScoredRecipe` replaces the Phase-A.8 placeholder in types/engine.ts.
 *    Additive fields `slug` + `cookTimeMinutes` are carried so the screens can route
 *    and render without a second query. `recipeId` is the DB integer id; `-1` marks a
 *    non-DB entry (AI fallback) and never matches `recentlyCooked`.
 *  - atRiskIngredientsUsed holds matched items with a KNOWN lifetime (daysRemaining !==
 *    null), only when ≤ 4 days (critical/warning). Safe matches still earn matchBonus
 *    but are not "at risk" — claiming otherwise would cry wolf.
 *  - Matched items with unknown lifetime count toward matchBonus only (no risk claim).
 *  - Score is clamped at ≥ 0; repeatPenalty applies to `recentlyCooked` (last 5 by caller).
 *  - Ingredient matching: food_item_id (integer) first; lowercase-name fallback.
 *    foodItemId === null ingredients are pantry staples: never checked, never missing.
 *  - Tie-breaking is stable by recipe id ascending — output order is fully determined.
 *  - Weights (+10 / +5 / +2 / +0.5 · +3 per match · −8 missing required · −15 recent)
 *    are NOT empirically validated — hand-tuned heuristics. Say so wherever shown.
 *  - DB ingredient JSON stores `optional` (inverted at seed time); the DB layer
 *    (parseRecipeIngredients) inverts it back to `required`. Never trust the raw blob.
 */
import { getUrgency } from './shelfLife';

export interface ScoredRecipe {
  recipeId: number;                        // DB recipes.id; -1 = non-DB (e.g. AI fallback)
  recipeName: string;
  slug: string;                            // additive — for /recipe/[slug] routing
  cookTimeMinutes: number;                 // additive — for card display
  score: number;                           // higher = better match; clamped ≥ 0
  atRiskIngredientsUsed: Array<{
    name: string;
    daysLeft: number;                      // whole days; ≤ 0 = use today/overdue
    urgency: 'critical' | 'warning' | 'safe';
  }>;
  missingRequired: string[];               // required ingredients absent from inventory
  scoreExplanation: string;                // human-readable, always shown
}

export interface InventoryLike {
  foodItemId: number | null;
  name: string;
  daysRemaining: number | null;            // null = unknown lifetime (no risk claim)
  status?: string;                         // defaults to 'active'
}

export interface RecipeIngredient {
  foodItemId: number | null;               // integer FK; null = pantry staple (never missing)
  name: string;
  quantity: string;                        // display text, e.g. "100g" — informational only
  required: boolean;                       // true = needed; optional = substitutable
}

export interface RecipeLike {
  id: number;
  slug: string;
  name: string;
  cookTimeMinutes: number;
  ingredients: RecipeIngredient[];
}

const norm = (s: string) => s.trim().toLowerCase();

export function scoreRecipes(
  inventory: InventoryLike[],
  recipes: RecipeLike[],
  recentlyCooked: number[],
): ScoredRecipe[] {
  const active = inventory.filter((i) => (i.status ?? 'active') === 'active');
  const byId = new Map<number, InventoryLike>();
  const byName = new Map<string, InventoryLike>();
  for (const item of active) {
    if (item.foodItemId != null && !byId.has(item.foodItemId)) byId.set(item.foodItemId, item);
    const key = norm(item.name);
    if (!byName.has(key)) byName.set(key, item);
  }

  const scored: ScoredRecipe[] = recipes.map((recipe) => {
    const matched: InventoryLike[] = [];
    const missingRequired: string[] = [];

    for (const ing of recipe.ingredients) {
      if (ing.foodItemId == null) continue;               // pantry staple — never checked
      const hit = byId.get(ing.foodItemId) ?? byName.get(norm(ing.name));
      if (hit) matched.push(hit);
      else if (ing.required) missingRequired.push(ing.name);
    }

    let urgencyScore = 0;
    const atRisk: ScoredRecipe['atRiskIngredientsUsed'] = [];
    for (const m of matched) {
      const d = m.daysRemaining;
      if (d == null || Number.isNaN(d)) continue;         // unknown lifetime: no risk claim
      if (d <= 0) urgencyScore += 10;
      else if (d <= 2) urgencyScore += 5;
      else if (d <= 4) urgencyScore += 2;
      else urgencyScore += 0.5;
      if (d <= 4) {
        const u = getUrgency(d);
        atRisk.push({ name: m.name, daysLeft: d, urgency: u === 'frozen' ? 'safe' : u });
      }
    }

    const matchBonus = matched.length * 3;
    const missingPenalty = missingRequired.length * 8;
    const repeatPenalty = recentlyCooked.includes(recipe.id) ? 15 : 0;
    const score = Math.max(0, urgencyScore + matchBonus - missingPenalty - repeatPenalty);

    // Human-readable explanation — always disclosed, never hidden math.
    let scoreExplanation: string;
    if (atRisk.length > 0) {
      scoreExplanation = `Uses ${atRisk.length} expiring item(s): ${atRisk.map((i) => i.name).join(', ')}`;
    } else if (matched.length > 0) {
      scoreExplanation = `Uses ${matched.length} pantry item(s) — none urgent`;
    } else {
      scoreExplanation = 'No matching items in your pantry';
    }
    if (missingRequired.length > 0) scoreExplanation += ` · Missing: ${missingRequired.join(', ')}`;

    return {
      recipeId: recipe.id,
      recipeName: recipe.name,
      slug: recipe.slug,
      cookTimeMinutes: recipe.cookTimeMinutes,
      score,
      atRiskIngredientsUsed: atRisk,
      missingRequired,
      scoreExplanation,
    };
  });

  // Deterministic: score desc, then id asc (stable)
  return scored.sort((a, b) => (b.score - a.score) || (a.recipeId - b.recipeId));
}
