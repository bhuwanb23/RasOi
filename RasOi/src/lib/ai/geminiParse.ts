/**
 * D.6 — PURE Gemini helpers, extracted for testability (same pattern as mirageParse/dateParser).
 * NO React Native / network / env imports — safe to import from the verify harness.
 * geminiService.ts wraps these with the actual API call, rate limiting and caching.
 * Honesty rules are unchanged: parsed output is UNVERIFIED; Tamil is dropped; never throws.
 */
import { RECIPES } from '../data/recipes';
import { FOOD_ITEMS } from '../data/foodItems';
import type { Recipe } from '../../types/recipe';

export interface ExpiringItemInput {
  name: string;
  daysLeft: number;
}


export function buildPrompt(items: ExpiringItemInput[]): string {
  const list = items.map((i) => `- ${i.name} (about ${i.daysLeft} day(s) left)`).join('\n');
  return [
    'You are a South Indian home-cooking assistant. The user wants ONE recipe that uses up food that is about to spoil.',
    'Items expiring soonest:',
    list,
    'Write ONE simple vegetarian South Indian recipe using at least 2 of these items plus common pantry staples (salt, oil, onion, chili, cumin, mustard seeds, curry leaves) the user is assumed to have.',
    'Hard rules: no meat, egg or fish. No health or medical claims. No citations or credentials. Quantities in grams or kitchen units. If nuts or dairy are used, say so plainly in the tags (e.g. "contains-nuts", "contains-dairy").',
    'Reply with RAW JSON only — no markdown, no code fences, no commentary. Exact shape:',
    '{"name": string, "ingredients": [{"name": string, "quantity": string}], "steps": [string], "cook_time_minutes": number, "tags": [string]}',
  ].join('\n');
}

/** Pure parser — exported for review/testing. Returns a Recipe or null. Never throws. */
export function parseGeminiRecipe(raw: string): Recipe | null {
  try {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    const obj = JSON.parse(cleaned) as Record<string, unknown>;
    const name = typeof obj.name === 'string' ? obj.name.trim() : '';
    if (name.length < 3 || name.length > 120) return null;
    const rawIngredients = Array.isArray(obj.ingredients) ? obj.ingredients : [];
    const ingredients = rawIngredients.slice(0, 20).flatMap((ing) => {
      if (typeof ing !== 'object' || ing === null) return [];
      const n = typeof (ing as Record<string, unknown>).name === 'string' ? String((ing as Record<string, unknown>).name).trim() : '';
      const q = (ing as Record<string, unknown>).quantity;
      if (!n) return [];
      return [{ name: n, foodItemId: null, qty: q == null ? 'to taste' : String(q).slice(0, 60), required: true }];
    });
    if (ingredients.length < 1) return null;
    const steps = (Array.isArray(obj.steps) ? obj.steps : [])
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .slice(0, 20)
      .map((s) => s.trim().slice(0, 400));
    if (steps.length < 1) return null;
    const tmin = Number(obj.cook_time_minutes);
    const timeMin = Number.isFinite(tmin) ? Math.min(240, Math.max(1, Math.round(tmin))) : 20;
    const tags = (Array.isArray(obj.tags) ? obj.tags : [])
      .filter((t): t is string => typeof t === 'string')
      .slice(0, 8)
      .map((t) => t.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 30))
      .filter(Boolean);
    // djb2 — deterministic slug without leaking input into logs elsewhere
    let h = 5381;
    const basis = name + '|' + JSON.stringify(ingredients);
    for (let i = 0; i < basis.length; i++) h = ((h * 33) ^ basis.charCodeAt(i)) >>> 0;
    return {
      slug: `gemini-${h.toString(16)}`,
      name,
      // name_tamil deliberately dropped: model Tamil is unreviewed — ships nowhere.
      cuisine: 'south-indian',
      timeMin,
      servings: 2,
      ingredients,
      steps,
      tags: ['gemini', 'unverified', ...tags],
      vegetarian: true, // prompt mandates no meat/egg/fish; still unverified — labelled
      source: 'gemini',
    };
  } catch {
    return null;
  }
}
const normalize = (s: string): string => s.toLowerCase().replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();

/** Deterministic curated fallback: best pantry overlap across the 30 curated recipes. */
export function pickFallbackCuratedRecipe(items: ExpiringItemInput[]): Recipe {
  const names = items.map((i) => normalize(i.name));
  const slugs = new Set(
    FOOD_ITEMS.filter((f) => {
      const n = normalize(f.name);
      return names.some((x) => x.includes(f.slug) || n.includes(x) || x.includes(n));
    }).map((f) => f.slug)
  );
  let best: Recipe = RECIPES[0];
  let bestScore = -1;
  for (const recipe of RECIPES) {
    let score = 0;
    for (const ing of recipe.ingredients) {
      if (ing.foodItemId && slugs.has(ing.foodItemId)) score += ing.required ? 2 : 1;
    }
    if (score > bestScore || (score === bestScore && recipe.timeMin < best.timeMin)) {
      bestScore = score;
      best = recipe;
    }
  }
  return best;
}
