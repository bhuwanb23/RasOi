/**
 * A.9 — OPTIONAL Gemini enhancement ("surprise me" recipe). Not a demo dependency.
 *
 * HONESTY RULES ENFORCED HERE (do not relax):
 *  - The key lives in git-ignored `.env` → `app.config.ts extra.geminiApiKey` → `Constants.expoConfig.extra`.
 *    It is NEVER committed, logged, or printed. `.env.example` carries a placeholder only.
 *  - Generated recipes are UNVERIFIED and labelled so (`source: 'gemini'`, reason string).
 *    No invented provenance, credentials, citations, health claims, or allergen guarantees.
 *  - Tamil output from the model is DISCARDED — no unreviewed Tamil ships in UI.
 *  - Fallback to the 30 curated recipes is mandatory and automatic on ANY failure
 *    (offline, quota, rate-limit, parse error, wrong shape). The app never blocks on Gemini.
 *  - Client-side rate limit: 1 call / 5 min. Identical inputs are cached (cache hits ≠ calls).
 *    After a failure we cache the null — we do not hammer the API.
 *  - Free tier only (15 RPM / 1,000 req/day at time of writing — verify before demo).
 *  - Known limitation, stated: an API key shipped inside the app bundle is extractable.
 *    Acceptable for a hackathon demo with a restricted, throwaway key. Production = server-side proxy.
 */
import Constants from 'expo-constants';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { RECIPES } from '../data/recipes';
import { FOOD_ITEMS } from '../data/foodItems';
import type { Recipe } from '../../types/recipe';

export interface ExpiringItemInput {
  name: string;
  daysLeft: number;
}

export const GEMINI_RATE_LIMIT_MS = 5 * 60 * 1000; // 1 call / 5 minutes, client-side
export const GEMINI_MODEL = 'gemini-2.0-flash';

let lastCallAt = 0;
const cache = new Map<string, Recipe | null>();

function rawKey(): string {
  const k = (Constants.expoConfig?.extra as { geminiApiKey?: unknown } | undefined)?.geminiApiKey;
  return typeof k === 'string' ? k.trim() : '';
}

export function isGeminiAvailable(): boolean {
  const k = rawKey();
  return k.length > 0 && !/your_gemini_api_key_here|changeme|x{3,}/i.test(k);
}

export function geminiCooldownRemainingMs(): number {
  return Math.max(0, GEMINI_RATE_LIMIT_MS - (Date.now() - lastCallAt));
}

export function clearGeminiCache(): void {
  cache.clear();
  lastCallAt = 0;
}

function buildPrompt(items: ExpiringItemInput[]): string {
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

/** One network attempt. Returns null on ANY failure — callers must use the curated fallback. */
export async function generateRecipeFromExpiring(items: ExpiringItemInput[]): Promise<Recipe | null> {
  if (items.length === 0) return null;
  if (!isGeminiAvailable()) return null;
  if (Date.now() - lastCallAt < GEMINI_RATE_LIMIT_MS) return null;
  const cacheKey = [...items].map((i) => i.name.trim().toLowerCase()).sort().join('|');
  if (cache.has(cacheKey)) return cache.get(cacheKey) ?? null;
  lastCallAt = Date.now();
  try {
    const genAI = new GoogleGenerativeAI(rawKey());
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 1024 },
    });
    const res = await model.generateContent(buildPrompt(items));
    const recipe = parseGeminiRecipe(res.response.text());
    cache.set(cacheKey, recipe);
    return recipe;
  } catch {
    cache.set(cacheKey, null); // remember the failure — no retry storms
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
