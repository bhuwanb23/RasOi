/**
 * A.8 spec — recipe suggestions + history. Suggestions are scored by the C.2 engine
 * (urgency-weighted, deterministic, honest explanation). A.9 adds an OPTIONAL Gemini
 * enhancement — unverified, rate-limited, cached, with a mandatory curated fallback.
 * Never required; never blocks.
 */
import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import { scoreRecipes, type InventoryLike } from '../lib/engines/recipeScoring';
import { listRecipesWithIngredients, getRecentRecipeIds } from '../lib/database/queries';
import { daysBetween, todayISO } from '../lib/utils/dateHelpers';
import type { ScoredRecipe } from '../types/engine';
import type { RecipeHistoryEntry } from '../types/history';
import { generateRecipeFromExpiring, pickFallbackCuratedRecipe, type ExpiringItemInput } from '../lib/ai/geminiService';

let dbRef: SQLiteDatabase | null = null;
export function registerRecipeDb(db: SQLiteDatabase): void { dbRef = db; }

interface RecipeState {
  suggestedRecipes: ScoredRecipe[];
  cookTonightRecipe: ScoredRecipe | null;
  recentlyCooked: RecipeHistoryEntry[];
  isGenerating: boolean;
  // spec actions
  calculateSuggestions: () => void;
  generateGeminiRecipe: (expiringItems: ExpiringItemInput[]) => Promise<void>;
  markCooked: (recipeSlug: string, ingredientsUsed?: Array<{ inventoryId: number; quantityG: number }>, wasAppSuggested?: boolean) => void;
  loadHistory: () => void;
}

export const useRecipeStore = create<RecipeState>((set, get) => ({
  suggestedRecipes: [],
  cookTonightRecipe: null,
  recentlyCooked: [],
  isGenerating: false,

  // C.2 — deterministic urgency-weighted scoring over the SQLite catalog.
  // Called on inventory changes / screen focus / after markCooked — never in background.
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

  markCooked: (recipeSlug, ingredientsUsed = [], wasAppSuggested = false) => {
    if (!dbRef) return;
    const row = dbRef.getFirstSync<{ id: number }>('SELECT id FROM recipes WHERE slug = ?', [recipeSlug]);
    if (!row) return;
    dbRef.runSync(
      `INSERT INTO recipe_history (recipe_id, date_cooked, ingredients_used, was_app_suggested, created_at)
       VALUES (?,?,?,?,?)`,
      [row.id, todayISO(), JSON.stringify(ingredientsUsed), wasAppSuggested ? 1 : 0, new Date().toISOString()]
    );
    get().loadHistory();
    get().calculateSuggestions();
  },

  loadHistory: () => {
    if (!dbRef) return;
    const rows = dbRef.getAllSync<{ id: number; slug: string; date_cooked: string; user_rating: number | null; was_app_suggested: number }>(
      `SELECT h.id, r.slug AS slug, h.date_cooked, h.user_rating, h.was_app_suggested
         FROM recipe_history h JOIN recipes r ON r.id = h.recipe_id
        ORDER BY h.created_at DESC LIMIT 5`
    );
    set({
      recentlyCooked: rows.map((r) => ({
        id: r.id,
        recipeSlug: r.slug,
        dateCooked: r.date_cooked,
        userRating: r.user_rating,
        wasAppSuggested: r.was_app_suggested === 1,
      })),
    });
  },
}));
