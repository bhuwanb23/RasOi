/**
 * C.2 — urgency-weighted recipe score. Full algorithm: src/lib/engines/recipeScoring.ts.
 * Weights are hand-tuned heuristics, NOT empirically validated — say so wherever shown.
 * `slug`/`cookTimeMinutes` are additive to the spec's ScoredRecipe (screens need them;
 * documented in decision-log "latest, 15"). `recipeId` -1 marks a non-DB entry (AI fallback).
 * NOTE: `recipe` (the old placeholder field) is gone — carry slug + name instead.
 */
export interface ScoredRecipe {
  recipeId: number;
  recipeName: string;
  slug: string;
  cookTimeMinutes: number;
  score: number;
  atRiskIngredientsUsed: Array<{
    name: string;
    daysLeft: number;
    urgency: 'critical' | 'warning' | 'safe';
  }>;
  missingRequired: string[];
  scoreExplanation: string;
}
