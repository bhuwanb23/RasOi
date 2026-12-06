/** Mirror of SQLite recipe_history — written by markRecipeCooked, read by recipeStore. */
export interface RecipeHistoryEntry {
  id: number;
  recipeSlug: string;
  dateCooked: string;
  userRating: number | null;
  wasAppSuggested: boolean;
}
/** C.6 spec name — identical shape to RecipeHistoryEntry (one record, zero duplication). */
export type RecipeHistoryItem = RecipeHistoryEntry;
