/** Mirror of SQLite recipe_history — written by markCooked, read by recipeStore. */
export interface RecipeHistoryEntry {
  id: number;
  recipeSlug: string;
  dateCooked: string;
  userRating: number | null;
  wasAppSuggested: boolean;
}
/** Mirror of SQLite weekly_summary row for the Impact dashboard chart. */
export interface WeeklySummaryRow {
  weekStart: string;         // ISO Monday
  totalItemsTracked: number;
  itemsUsed: number;
  itemsFrozen: number;
  itemsTossed: number;
  totalKgCounted: number;
  totalValueEstInr: number;
  totalCo2eScenarioKg: number;
  streakDays: number;
}
