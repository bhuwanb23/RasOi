/**
 * A.8 spec — recipe suggestions + history. Suggestions are scored by the C.2 engine
 * (urgency-weighted, deterministic, honest explanation). A.9 adds an OPTIONAL Gemini
 * enhancement — unverified, rate-limited, cached, with a mandatory curated fallback.
 * Never required; never blocks.
 */
import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import { scoreRecipes, type InventoryLike } from '../lib/engines/recipeScoring';
import { listRecipesWithIngredients, getRecentRecipeIds, getRecentlyCooked, markRecipeCooked as markRecipeCookedQuery, type MarkRecipeCookedInput } from '../lib/database/queries';
import { daysBetween, todayISO } from '../lib/utils/dateHelpers';
import type { ScoredRecipe } from '../types/engine';
import type { RecipeHistoryEntry } from '../types/history';
import { useImpactStore } from './impactStore';
import { generateRecipeFromExpiring, pickFallbackCuratedRecipe, type ExpiringItemInput } from '../lib/ai/geminiService';
import { isGeminiEnabled } from '../lib/ai/aiConfig';

let dbRef: SQLiteDatabase | null = null;
export function registerRecipeDb(db: SQLiteDatabase): void { dbRef = db; }

/**
 * The post-cook inventory-cache invalidation is registered from the app entry point
 * (_layout.tsx) — NOT imported here. recipeStore must not import inventoryStore
 * (inventoryStore imports recipeStore for C.5 Step 3 rankings refresh → cycle).
 * Same registration pattern as the dbRef registrations above.
 */
let onInventoryInvalidate: (() => void) | null = null;
export function registerInventoryRefresh(fn: () => void): void { onInventoryInvalidate = fn; }


interface RecipeState {
  suggestedRecipes: ScoredRecipe[];
  cookTonightRecipe: ScoredRecipe | null;
  recentlyCooked: RecipeHistoryEntry[];
  isGenerating: boolean;
  // spec actions
  calculateSuggestions: () => void;
  generateGeminiRecipe: (expiringItems: ExpiringItemInput[]) => Promise<void>;
  /** C.6 — records the cook, logs 'used' for each matched active inventory item (earliest expiry first), refreshes all caches. */
  markRecipeCooked: (input: MarkRecipeCookedInput) => void;
  loadHistory: () => void;
}

export const useRecipeStore = create<RecipeState>((set, get) => ({
  suggestedRecipes: [],
  cookTonightRecipe: null,
  recentlyCooked: [],
  isGenerating: false,

  // C.2 — deterministic urgency-weighted scoring over the SQLite catalog.
  // Called on inventory changes / screen focus / after markRecipeCooked — never in background.
  calculateSuggestions: () => {
    if (!dbRef) { set({ suggestedRecipes: [], cookTonightRecipe: null }); return; }
    try {
      const today = todayISO();
      const rows = dbRef.getAllSync<{ food_item_id: number | null; name: string; estimated_expiry: string | null }>(
        "SELECT food_item_id, name, estimated_expiry FROM inventory WHERE status = 'active'"
      );
      const inventory: InventoryLike[] = rows.map((r) => ({
        foodItemId: r.food_item_id,
        name: r.name,
        daysRemaining: r.estimated_expiry ? daysBetween(today, r.estimated_expiry) : null,
        status: 'active',
      }));
      const recipes = listRecipesWithIngredients(dbRef);
      const recentIds = getRecentRecipeIds(dbRef, 5);
      const scored = scoreRecipes(inventory, recipes, recentIds);
      set({ suggestedRecipes: scored, cookTonightRecipe: scored[0] ?? null });
    } catch (err) {
      console.warn('[recipes] calculateSuggestions failed', err);
      set({ suggestedRecipes: [], cookTonightRecipe: null });
    }
  },

  // Optional Gemini enhancement (A.9). Mandatory curated fallback; never blocks; no UI is wired yet.
  generateGeminiRecipe: async (expiringItems) => {
    if (!isGeminiEnabled()) { set({ isGenerating: false }); return; } // D.6 — Tier 2 gate; unreachable in default builds
    set({ isGenerating: true });
    try {
      const gemini = await generateRecipeFromExpiring(expiringItems);
      const entry: ScoredRecipe = gemini
        ? { recipeId: -1, recipeName: gemini.name, slug: `gemini-${Date.now()}`, cookTimeMinutes: gemini.timeMin ?? 30, score: 0, atRiskIngredientsUsed: [], missingRequired: [], scoreExplanation: 'AI-generated (unverified) — review before cooking' }
        : (() => { const fb = pickFallbackCuratedRecipe(expiringItems); return { recipeId: -1, recipeName: fb.name, slug: fb.slug, cookTimeMinutes: fb.timeMin, score: 0, atRiskIngredientsUsed: [], missingRequired: [], scoreExplanation: 'curated fallback — Gemini offline, unavailable or rate-limited' }; })();
      set((s) => ({ suggestedRecipes: [entry, ...s.suggestedRecipes], cookTonightRecipe: entry, isGenerating: false }));
    } catch {
      const fb = pickFallbackCuratedRecipe(expiringItems);
      const entry: ScoredRecipe = {
        recipeId: -1, recipeName: fb.name, slug: fb.slug, cookTimeMinutes: fb.timeMin,
        score: 0, atRiskIngredientsUsed: [], missingRequired: [],
        scoreExplanation: 'curated fallback — Gemini call failed',
      };
      set((s) => ({ suggestedRecipes: [entry, ...s.suggestedRecipes], cookTonightRecipe: entry, isGenerating: false }));
    }
  },

  markRecipeCooked: (input) => {
    if (!dbRef) return;
    markRecipeCookedQuery(dbRef, input);          // INSERT history + log 'used' outcomes (earliest expiry first); throws on unknown slug — caller (B.8) catches and says so
    get().loadHistory();
    get().calculateSuggestions();                  // repeat penalty (−15) now applies — C.2
    useImpactStore.getState().loadAllStats();      // the cook just logged outcomes — recompute tallies (C.4 Step 6)
    onInventoryInvalidate?.();                     // refresh pantry cache without an import cycle (see registerInventoryRefresh)
  },

  loadHistory: () => {
    if (!dbRef) return;
    set({ recentlyCooked: getRecentlyCooked(dbRef, 5) });
  },
}));
