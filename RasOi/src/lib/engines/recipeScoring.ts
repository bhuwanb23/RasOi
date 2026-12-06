/**
 * PHASE C — NOT IMPLEMENTED YET.
 * Design: deterministic, explainable urgency-weighted score (boost per at-risk
 * ingredient, penalty per missing required ingredient). Shown to the user as
 * "uses 2 ingredients expiring soon". Untested heuristic; README says so.
 */
export function scoreRecipesForInventory(_inventoryItemIds: string[]): Array<{ recipeId: string; score: number }> {
  throw new Error('Phase C: recipe scoring not implemented yet');
}
