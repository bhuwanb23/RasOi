/**
 * D.6 — OPTIONAL Gemini enhancement ("Ask AI for a recipe" on B.7). Not a demo dependency.
 *
 * HONESTY RULES ENFORCED HERE (do not relax):
 *  - The key lives in git-ignored `.env` → `app.config.ts extra.geminiApiKey` → `Constants.expoConfig.extra`.
 *    It is NEVER committed, logged, or printed. `.env.example` carries a placeholder only.
 *  - Generated recipes are UNVERIFIED and labelled so (`source: 'gemini'`, tags).
 *    No invented provenance, credentials, citations, health claims, or allergen guarantees.
 *  - Tamil output from the model is DISCARDED — no unreviewed Tamil ships in UI.
 *  - Fallback to the 30 curated recipes is mandatory and automatic on ANY failure
 *    (offline, quota, rate-limit, parse error, wrong shape). The app never blocks on Gemini.
 *  - Client-side rate limit (D.6): 1 call / 5 minutes, ≤ 3 calls per session, ≤ 10 per day
 *    (day = local ISO date, tracked in MMKV). Successful identical-input responses are cached
 *    for 24 h in SQLite (`ai_recipe_cache`, v6) AND in memory — cache hits are NOT calls.
 *    After a network failure we cache the null in memory — we do not hammer the API.
 *  - Free tier only (15 RPM / 1,000 req/day at time of writing — UNVERIFIED for the demo
 *    window; Google has changed quotas before. Check before any public release.)
 *  - Known limitation, stated: an API key shipped inside the app bundle is extractable.
 *    Acceptable for a hackathon demo with a restricted, throwaway key. Production = server-side proxy.
 *  - NEVER called automatically — not on screen load, not in background. Only from an explicit user tap (B.7).
 *
 * Pure prompt/parse/fallback logic lives in ./geminiParse (no RN imports) and is
 * re-exported here so existing call-sites keep working unchanged.
 */
import Constants from 'expo-constants';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Recipe } from '../../types/recipe';
import { storage } from '../mmkv';
import { buildPrompt, parseGeminiRecipe, pickFallbackCuratedRecipe, type ExpiringItemInput } from './geminiParse';

export { buildPrompt, parseGeminiRecipe, pickFallbackCuratedRecipe };
export type { ExpiringItemInput };

export const GEMINI_RATE_LIMIT_MS = 5 * 60 * 1000; // 1 call / 5 minutes, client-side
export const MAX_SESSION_CALLS = 3;                // D.6 — exploration guard
export const MAX_DAILY_CALLS = 10;                // D.6 — stays far under free-tier daily quota
export const GEMINI_CACHE_TTL_HOURS = 24;         // D.6 — identical inputs reuse for 24 h
export const GEMINI_MODEL = 'gemini-2.0-flash';

let lastCallAt = 0;
let sessionCallCount = 0;
const memoryCache = new Map<string, Recipe | null>();

// ── SQLite cache registration (same pattern as registerRecipeDb) ─────────────
let dbRef: SQLiteDatabase | null = null;
export function registerGeminiDb(db: SQLiteDatabase): void { dbRef = db; }

function todayKey(): string { return new Date().toISOString().split('T')[0]; }
const dailyKey = (): string => `gemini_calls_${todayKey()}`;
export function getDailyCallCount(): number { return Number(storage.getString(dailyKey()) ?? '0') || 0; }
function incrementDailyCallCount(): void { storage.set(dailyKey(), String(getDailyCallCount() + 1)); }
export function getSessionCallCount(): number { return sessionCallCount; }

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
  memoryCache.clear();
  lastCallAt = 0;
  sessionCallCount = 0;
}

/** Why a call would be refused right now — drives the B.7 disabled state. null = callable. */
export function geminiBlockReason(): 'no-key' | 'cooldown' | 'session-cap' | 'daily-cap' | null {
  if (!isGeminiAvailable()) return 'no-key';
  if (Date.now() - lastCallAt < GEMINI_RATE_LIMIT_MS) return 'cooldown';
  if (sessionCallCount >= MAX_SESSION_CALLS) return 'session-cap';
  if (getDailyCallCount() >= MAX_DAILY_CALLS) return 'daily-cap';
  return null;
}
export function canCall(): boolean { return geminiBlockReason() === null; }

const cacheKeyFor = (items: ExpiringItemInput[]): string =>
  [...items].map((i) => i.name.trim().toLowerCase()).sort().join('|');

// SQLite read — failures here must never break generation; degrade to a cache miss.
async function getCachedRecipe(hash: string): Promise<Recipe | null | undefined> {
  if (!dbRef) return undefined;
  try {
    const row = await dbRef.getFirstAsync<{ recipe_json: string }>(
      `SELECT recipe_json FROM ai_recipe_cache WHERE ingredient_hash = ? AND created_at > datetime('now', '-${GEMINI_CACHE_TTL_HOURS} hours')`,
      [hash]
    );
    if (!row) return undefined;
    const parsed = JSON.parse(row.recipe_json) as Recipe;
    return parsed && typeof parsed === 'object' && typeof parsed.name === 'string' ? parsed : undefined;
  } catch (err) {
    console.warn('[gemini] cache read failed (treating as miss)', err);
    return undefined;
  }
}

async function cacheRecipe(hash: string, recipe: Recipe): Promise<void> {
  if (!dbRef) return;
  try {
    await dbRef.runAsync(
      `INSERT OR REPLACE INTO ai_recipe_cache (ingredient_hash, recipe_json, created_at) VALUES (?, ?, datetime('now'))`,
      [hash, JSON.stringify(recipe)]
    );
  } catch (err) {
    console.warn('[gemini] cache write failed (continuing without cache)', err);
  }
}

/** One network attempt. Returns null on ANY failure — callers must use the curated fallback. */
export async function generateRecipeFromExpiring(items: ExpiringItemInput[]): Promise<Recipe | null> {
  if (items.length === 0) return null;
  if (!canCall()) return null;                    // no-key / cooldown / session-cap / daily-cap — caller reads geminiBlockReason()
  const hash = cacheKeyFor(items);
  const hit = memoryCache.get(hash);
  if (hit !== undefined) return hit;              // memory includes cached failures (null)
  const sqliteHit = await getCachedRecipe(hash);
  if (sqliteHit !== undefined) { memoryCache.set(hash, sqliteHit); return sqliteHit; }

  lastCallAt = Date.now();
  sessionCallCount += 1;
  incrementDailyCallCount();
  try {
    const genAI = new GoogleGenerativeAI(rawKey());
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 1024 },
    });
    const res = await model.generateContent(buildPrompt(items));
    const recipe = parseGeminiRecipe(res.response.text());
    memoryCache.set(hash, recipe);
    if (recipe) await cacheRecipe(hash, recipe); // only successes persist across restarts
    return recipe;
  } catch {
    memoryCache.set(hash, null);                  // remember the failure — no retry storms
    return null;
  }
}
