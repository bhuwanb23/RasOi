/**
 * A.8 spec — recipe suggestions + history. Suggestions come from the static 30-recipe
 * engine (Phase C scores). A.9 adds an OPTIONAL Gemini enhancement — unverified,
 * rate-limited, cached, with a mandatory curated fallback. Never required; never blocks.
 */
import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import { RECIPES } from '../lib/data/recipes';
import type { ScoredRecipe } from '../types/engine';
import type { RecipeHistoryEntry } from '../types/history';
import { todayISO } from '../lib/utils/dateHelpers';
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

  // Honest placeholder until Phase C scores: static order, score 0, reason says so.
  calculateSuggestions: () => {
    const top = RECIPES.slice(0, 5).map((recipe) => ({
      recipe,
      score: 0,
      reasons: ['awaiting Phase C urgency scoring'],
    }));
    set({ suggestedRecipes: top, cookTonightRecipe: top[0] ?? null });
  },

  // Optional Gemini enhancement (A.9). Mandatory curated fallback; never blocks; no UI is wired yet.
  generateGeminiRecipe: async (expiringItems) => {
    set({ isGenerating: true });
    try {
      const gemini = await generateRecipeFromExpiring(expiringItems);
      const entry: ScoredRecipe = gemini
        ? { recipe: gemini, score: 0, reasons: ['AI-generated (unverified) — review before cooking'] }
        : { recipe: pickFallbackCuratedRecipe(expiringItems), score: 0, reasons: ['curated fallback — Gemini offline, unavailable or rate-limited'] };
      set((s) => ({ suggestedRecipes: [entry, ...s.suggestedRecipes], cookTonightRecipe: entry, isGenerating: false }));
    } catch {
      const entry: ScoredRecipe = {
        recipe: pickFallbackCuratedRecipe(expiringItems),
        score: 0,
        reasons: ['curated fallback — Gemini call failed'],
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
