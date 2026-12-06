import type { Recipe } from './recipe';
/** A recipe plus its urgency-weighted score. Phase C implements scoring; Phase A.8 wires the container. */
export interface ScoredRecipe {
  recipe: Recipe;
  score: number;
  reasons: string[];   // human-readable: "uses 2 items expiring soon" — never hidden math
}
