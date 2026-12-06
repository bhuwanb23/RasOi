/** Phase A.8 — reads recipeStore; scoring (urgency-weighted) is Phase C. */
import { useEffect } from 'react';
import { useRecipeStore } from '../stores/recipeStore';
import { useInventory } from './useInventory';

export function useRecipeSuggestions() {
  const { items } = useInventory();
  const { suggestedRecipes, calculateSuggestions } = useRecipeStore();
  useEffect(() => { calculateSuggestions(); }, [calculateSuggestions]);
  return { suggestions: suggestedRecipes.map((s) => s.recipe), scored: suggestedRecipes, atRiskCount: items.length, ready: false };
}
