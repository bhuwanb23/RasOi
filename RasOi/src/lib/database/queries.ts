/** All DB access — db-first, async (expo-sqlite). SQLite is the truth; stores are UI caches. */
import type { SQLiteDatabase } from 'expo-sqlite';
import { addDays, todayISO } from '../utils/dateHelpers';
import { calculateShelfLife } from '../engines/shelfLife';
import { calculateOutcomeImpact, type OutcomeRecord } from '../engines/impactCalculator';
import { FOOD_ITEMS } from '../data/foodItems';
import type { RecipeIngredient } from '../engines/recipeScoring';
import type { StorageClass } from '../../types/food';
import type { OutcomeKind } from '../../types/inventory';

const FOOD_BY_SLUG = new Map(FOOD_ITEMS.map((f) => [f.slug, f] as const));

export interface InventoryRow {
  id: number; food_item_id: number | null; food_item_slug: string | null;
  name: string; quantity_g: number; storage_method: StorageClass;
  added_date: string; estimated_expiry: string | null; status: string;
  user_reduce_days: number;   // C.1: user caution subtraction (0 = none)
  tip_applied: number;        // 0/1: user ticked "Applied tip" at add time
}

export function listFoodItems(db: SQLiteDatabase): Array<{ id: number; slug: string; name: string; unit: string }> {
  return db.getAllSync('SELECT id, slug, name, unit FROM food_items ORDER BY name');
}

export function searchFoodItems(db: SQLiteDatabase, prefix: string, limit = 8): Array<{ id: number; slug: string; name: string; unit: string; price_per_unit_inr: number; co2e_per_kg: number | null }> {
  const q = `%${prefix.replace(/[%_]/g, (m) => '\\' + m)}%`;
  return db.getAllSync(
    "SELECT id, slug, name, unit, price_per_unit_inr, co2e_per_kg FROM food_items WHERE name LIKE ? ESCAPE '\\' ORDER BY name LIMIT ?",
    [q, limit]
  );
}

export interface NewInventoryEntry {
  foodItemIdOrSlug: number | string | null;
  name: string;
  quantityG: number;                    // grams; see parseQuantityToGrams / default 500
  storage: StorageClass;
  addedVia: 'scan' | 'manual' | 'quick_add';
  userReduceDays?: number;              // C.1: 0/1/2 — user's own caution; persisted per item
  tipApplied?: boolean;                 // C.1: only when the user ticked "Applied tip"
}

export function addInventoryItem(db: SQLiteDatabase, e: NewInventoryEntry): number {
  const added = todayISO();
  const nowIso = new Date().toISOString();
  let foodItemId: number | null = null;
  let estimated: string | null = null;

  // Resolve slug → integer id and compute the (estimate-only) use-by date via the C.1 engine
  const reduceDays = Math.max(0, Math.min(2, Math.floor(e.userReduceDays ?? 0)));
  const tipApplied = e.tipApplied === true;
  const computeEstimate = (basis: { shelfLifeCounterDays: number | null; shelfLifeFridgeDays: number | null; shelfLifeFreezerDays: number | null; storageTipMultiplier?: number | null }) => {
    const r = calculateShelfLife({ foodItem: basis, storageMethod: e.storage, addedDate: added, userReduceDays: reduceDays, tipApplied });
    return r.baseShelfLifeDays == null ? null : r.estimatedExpiryDate;
  };

  if (typeof e.foodItemIdOrSlug === 'string') {
    const row = db.getFirstSync<{ id: number; sl: number | null; sf: number | null; sc: number | null }>(
      'SELECT id, shelf_life_fridge_days AS sl, shelf_life_freezer_days AS sf, shelf_life_counter_days AS sc FROM food_items WHERE slug = ?',
      [e.foodItemIdOrSlug]
    );
    if (row) {
      foodItemId = row.id;
      // Tip multiplier lives in the TS seed (user-supplied heuristic) — joined by slug, never from DB
      const seedItem = FOOD_BY_SLUG.get(e.foodItemIdOrSlug);
      estimated = computeEstimate({ shelfLifeCounterDays: row.sc, shelfLifeFridgeDays: row.sl, shelfLifeFreezerDays: row.sf, storageTipMultiplier: seedItem?.storageTipMultiplier ?? null });
    }
  } else {
    foodItemId = e.foodItemIdOrSlug;
    if (foodItemId != null) {
      const row = db.getFirstSync<{ slug: string | null; sl: number | null; sf: number | null; sc: number | null }>(
        'SELECT slug, shelf_life_fridge_days AS sl, shelf_life_freezer_days AS sf, shelf_life_counter_days AS sc FROM food_items WHERE id = ?',
        [foodItemId]
      );
      const seedItem = row?.slug ? FOOD_BY_SLUG.get(row.slug) : undefined;
      estimated = row ? computeEstimate({ shelfLifeCounterDays: row.sc, shelfLifeFridgeDays: row.sl, shelfLifeFreezerDays: row.sf, storageTipMultiplier: seedItem?.storageTipMultiplier ?? null }) : null;
    }
  }

  const res = db.runSync(
    `INSERT INTO inventory (food_item_id, name, quantity_g, storage_method, added_via, status, added_date, estimated_expiry, tip_applied, user_reduce_days, created_at, updated_at)
     VALUES (?,?,?,?,?,'active',?,?,?,?,?,?)`,
    [foodItemId, e.name, e.quantityG, e.storage, e.addedVia, added, estimated, tipApplied ? 1 : 0, reduceDays, nowIso, nowIso]
  );
  return Number(res.lastInsertRowId);
}

export function listInventory(db: SQLiteDatabase): InventoryRow[] {
  return db.getAllSync<InventoryRow>(
    `SELECT i.id, i.food_item_id, f.slug AS food_item_slug, i.name, i.quantity_g, i.storage_method,
            i.added_date, i.estimated_expiry, i.status, i.user_reduce_days, i.tip_applied
       FROM inventory i LEFT JOIN food_items f ON f.id = i.food_item_id
      WHERE i.status = 'active'
      ORDER BY i.estimated_expiry IS NULL, i.estimated_expiry ASC`
  );
}

export function atRiskCount(db: SQLiteDatabase, withinDays = 4): number {
  const cutoff = addDays(todayISO(), withinDays);
  return db.getFirstSync<{ n: number }>(
    "SELECT COUNT(*) AS n FROM inventory WHERE status = 'active' AND estimated_expiry IS NOT NULL AND estimated_expiry <= ?",
    [cutoff]
  )?.n ?? 0;
}

/**
 * C.4 — outcome logging. Idempotent, sync (the whole DB layer is sync).
 *
 * Spec corrections vs the supplied C.4 text (each documented in decision-log "latest, 17"):
 *  - 'still_have' is reinstated as an outcome row (schema v5 CHECK). It carries
 *    kg = 0 / ₹ = 0 / CO₂e = 0 (calculateOutcomeImpact), status stays 'active', and it
 *    stamps inventory.muted_until = today + 2 days (reminder delay; C.7 consumes it).
 *    Snoozes never make food "fresh" — estimated_expiry is NOT extended.
 *  - 'frozen' keeps status = 'active' and switches storage_method to 'freezer'
 *    (spec Step 5) — the A.8 scaffold set status='frozen', which hid the item from the
 *    active list and broke the freeze → cook-later path. estimated_expiry is recomputed
 *    from the FREEZER lifetime only. The C.1 counter-fallback is NOT applied here
 *    ("your frozen tomato expires in 3 days" would misinform); NULL lifetime → NULL expiry.
 *  - kg_involved / kg_counted are GRAMS (C.3). The pre-existing code stored kg — fixed.
 *  - estimated_expiry base date for the freeze recalc = the item's ORIGINAL added_date
 *    (spec is literal: "recalculate estimated_expiry using freezer shelf life").
 */

export interface LogOutcomeResult {
  outcomeId: number | null;   // null when the log was a no-op (already terminal)
  undoToken: string | null;   // `undo-<id>-<epoch>`; null on no-op
  alreadyLogged: boolean;     // true when the item was already terminal (no write happened)
}

const TERMINAL_STATUS = new Set(['used', 'tossed', 'expired']);

export function logOutcome(
  db: SQLiteDatabase,
  inventoryId: number,
  outcome: OutcomeKind,
  associatedRecipeId?: number | null,
): LogOutcomeResult {
  const nowIso = new Date().toISOString();

  // Step 1 — idempotency: used/tossed/expired are terminal. 'frozen' keeps the item
  // active (storage flip only), so used-after-freeze is naturally allowed (the
  // "frozen → used relog" case dissolves into normal operation).
  const current = db.getFirstSync<{ status: string; added_date: string; storage_method: StorageClass }>(
    'SELECT status, added_date, storage_method FROM inventory WHERE id = ?',
    [inventoryId]
  );
  if (!current) return { outcomeId: null, undoToken: null, alreadyLogged: false };
  if (TERMINAL_STATUS.has(current.status)) {
    const existing = db.getFirstSync<{ id: number }>(
      'SELECT id FROM outcomes WHERE inventory_id = ? ORDER BY id DESC LIMIT 1',
      [inventoryId]
    );
    return { outcomeId: existing?.id ?? null, undoToken: null, alreadyLogged: true };
  }

  // Step 2 — food item for price/CO₂e (may be null for free-text items)
  const item = db.getFirstSync<{ quantity_g: number; food_item_slug: string | null; price: number | null; co2e: number | null }>(
    `SELECT i.quantity_g, f.slug AS food_item_slug, f.price_per_unit_inr AS price, f.co2e_per_kg AS co2e
       FROM inventory i LEFT JOIN food_items f ON f.id = i.food_item_id WHERE i.id = ?`,
    [inventoryId]
  );

  // Step 3 — per-item impact (C.3 engine)
  const impact = calculateOutcomeImpact(outcome, item?.quantity_g ?? 0, item?.price, item?.co2e);

  // Step 4 — insert the outcome row
  const res = db.runSync(
    `INSERT INTO outcomes (inventory_id, outcome, outcome_date, kg_involved, kg_counted, rupee_value_est, co2e_scenario_kg, associated_recipe_id, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [inventoryId, outcome, todayISO(), impact.kgInvolved, impact.kgCounted, impact.rupeeValue, impact.co2eValue, associatedRecipeId ?? null, nowIso]
  );
  const outcomeId = Number(res.lastInsertRowId);

  // Step 5 — inventory status / snooze
  if (outcome === 'used' || outcome === 'tossed') {
    db.runSync('UPDATE inventory SET status = ?, updated_at = ? WHERE id = ?', [outcome, nowIso, inventoryId]);
  } else if (outcome === 'frozen') {
    // Stay active, move storage, recompute expiry from the FREEZER lifetime only.
    // No counter fallback here — null freezer lifetime → null expiry (unknown, not guessed).
    const seedItem = item?.food_item_slug ? FOOD_BY_SLUG.get(item.food_item_slug) : undefined;
    const freezerDays = seedItem?.shelfLifeFreezerDays ?? null;
    const newExpiry = freezerDays != null ? addDays(current.added_date, Math.round(freezerDays)) : null;
    db.runSync("UPDATE inventory SET storage_method = 'freezer', estimated_expiry = ?, updated_at = ? WHERE id = ?", [newExpiry, nowIso, inventoryId]);
  } else if (outcome === 'still_have') {
    db.runSync('UPDATE inventory SET muted_until = ?, updated_at = ? WHERE id = ?', [addDays(todayISO(), 2), nowIso, inventoryId]);
  }
  // partial_used: status stays active, nothing else changes (unknown portion).

  return { outcomeId, undoToken: `undo-${outcomeId}-${Date.now()}`, alreadyLogged: false };
}

/**
 * Undo an outcome within the 5 s window (UI-enforced). Deletes the outcome row and
 * reverses inventory to a derivable state:
 *   used/tossed → status 'active' (expiry untouched by the original action)
 *   frozen      → status 'active'; storage_method STAYS 'freezer' (the pre-freeze value
 *                 exists nowhere — we will not invent it); expiry recomputed with the
 *                 same freezer-only rule (null when no data)
 *   still_have  → outcome row deleted, muted_until cleared
 *   partial_used→ outcome row deleted (item was never touched)
 */
export function undoOutcome(db: SQLiteDatabase, outcomeId: number): boolean {
  const o = db.getFirstSync<{ id: number; inventory_id: number; outcome: OutcomeKind }>(
    'SELECT id, inventory_id, outcome FROM outcomes WHERE id = ?',
    [outcomeId]
  );
  if (!o) return false;
  const nowIso = new Date().toISOString();
  db.runSync('DELETE FROM outcomes WHERE id = ?', [outcomeId]);

  if (o.outcome === 'used' || o.outcome === 'tossed') {
    db.runSync("UPDATE inventory SET status = 'active', updated_at = ? WHERE id = ?", [nowIso, o.inventory_id]);
  } else if (o.outcome === 'frozen') {
    const row = db.getFirstSync<{ added_date: string; food_item_slug: string | null }>(
      `SELECT i.added_date, f.slug AS food_item_slug FROM inventory i LEFT JOIN food_items f ON f.id = i.food_item_id WHERE i.id = ?`,
      [o.inventory_id]
    );
    const seedItem = row?.food_item_slug ? FOOD_BY_SLUG.get(row.food_item_slug) : undefined;
    const freezerDays = seedItem?.shelfLifeFreezerDays ?? null;
    const newExpiry = freezerDays != null && row ? addDays(row.added_date, Math.round(freezerDays)) : null;
    db.runSync("UPDATE inventory SET status = 'active', estimated_expiry = ?, updated_at = ? WHERE id = ?", [newExpiry, nowIso, o.inventory_id]);
  } else if (o.outcome === 'still_have') {
    db.runSync('UPDATE inventory SET muted_until = NULL, updated_at = ? WHERE id = ?', [nowIso, o.inventory_id]);
  }
  return true;
}

/** Outcome rows for the C.3 engine — stored write-time values + CO₂e-factor coverage flag. */
export function listOutcomeRecords(db: SQLiteDatabase): OutcomeRecord[] {
  const rows = db.getAllSync<{
    outcome: string; outcomeDate: string; kgInvolved: number; kgCounted: number;
    rupeeValueEst: number; co2eScenarioKg: number; hadFactor: number;
  }>(
    `SELECT o.outcome AS outcome, o.outcome_date AS outcomeDate,
            o.kg_involved AS kgInvolved, o.kg_counted AS kgCounted,
            o.rupee_value_est AS rupeeValueEst, o.co2e_scenario_kg AS co2eScenarioKg,
            (f.co2e_per_kg IS NOT NULL) AS hadFactor
       FROM outcomes o
       JOIN inventory i ON i.id = o.inventory_id
       LEFT JOIN food_items f ON f.id = i.food_item_id`
  );
  return rows.map((r) => ({
    outcome: r.outcome as OutcomeRecord['outcome'],
    outcomeDate: r.outcomeDate,
    kgInvolved: r.kgInvolved,
    kgCounted: r.kgCounted,
    rupeeValueEst: r.rupeeValueEst,
    co2eScenarioKg: r.co2eScenarioKg,
    hadCo2eFactor: r.hadFactor === 1,
  }));
}

// ── C.2 recipe scoring support ──────────────────────────────────────────────────
export interface ParsedRecipeRow {
  id: number;
  slug: string;
  name: string;
  cookTimeMinutes: number;
  ingredients: RecipeIngredient[];
}

/**
 * Tolerant parser for the recipes.ingredients JSON column.
 * The seed stores: { food_item_id: int|null, name, quantity_g: number|null, qty: string, optional: boolean }
 * (note: `optional` is INVERTED vs the spec's `required`).
 * This normalizes to the spec shape: { foodItemId, name, quantity, required }.
 * Never trusts either shape blindly — a missing flag defaults to required=true
 * (conservative: flags the gap rather than hiding the ingredient).
 */
export function parseRecipeIngredients(json: string): RecipeIngredient[] {
  const raw = JSON.parse(json) as Array<Record<string, unknown>>;
  if (!Array.isArray(raw)) return [];
  return raw.map((i) => {
    const fid = i.foodItemId ?? i.food_item_id ?? null;
    const qty = i.quantity ?? i.qty ?? (i.quantity_g != null ? String(i.quantity_g) : '');
    let required: boolean;
    if (typeof i.required === 'boolean') required = i.required;
    else if (typeof i.optional === 'boolean') required = !i.optional;
    else required = true; // flagged in comment — inventory gap becomes visible, not silent
    return {
      foodItemId: typeof fid === 'number' && Number.isFinite(fid) ? fid : null,
      name: String(i.name ?? 'Unknown ingredient'),
      quantity: String(qty ?? ''),
      required,
    };
  });
}

/** All recipes with parsed, engine-ready ingredients. One bad row never kills the list. */
export function listRecipesWithIngredients(db: SQLiteDatabase): ParsedRecipeRow[] {
  const rows = db.getAllSync<{ id: number; slug: string; name: string; ingredients: string; cook_time_minutes: number }>(
    'SELECT id, slug, name, ingredients, cook_time_minutes FROM recipes ORDER BY id'
  );
  const out: ParsedRecipeRow[] = [];
  for (const r of rows) {
    try {
      out.push({ id: r.id, slug: r.slug, name: r.name, cookTimeMinutes: r.cook_time_minutes, ingredients: parseRecipeIngredients(r.ingredients) });
    } catch {
      console.warn(`[recipes] skipping recipe ${r.id} (${r.slug}): unparseable ingredients JSON`);
    }
  }
  return out;
}

/** Last N recipe ids from history — the repeat-penalty input (spec: last 5). */
export function getRecentRecipeIds(db: SQLiteDatabase, limit = 5): number[] {
  const rows = db.getAllSync<{ recipe_id: number }>(
    'SELECT recipe_id FROM recipe_history ORDER BY created_at DESC LIMIT ?',
    [limit]
  );
  return rows.map((r) => r.recipe_id);
}
