/** Mirror of SQLite recipe_history — written by markCooked, read by recipeStore. */
export interface RecipeHistoryEntry {
  id: number;
  recipeSlug: string;
  dateCooked: string;
  userRating: number | null;
  wasAppSuggested: boolean;
}