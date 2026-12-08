/** All DB access — db-first, async (expo-sqlite). SQLite is the truth; stores are UI caches. */
import type { SQLiteDatabase } from 'expo-sqlite';
import { addDays, daysBetween, todayISO } from '../utils/dateHelpers';
import { calculateShelfLife } from '../engines/shelfLife';
import { calculateOutcomeImpact, type OutcomeRecord } from '../engines/impactCalculator';
import { FOOD_ITEMS } from '../data/foodItems';
import type { RecipeIngredient } from '../engines/recipeScoring';
import type { StorageClass } from '../../types/food';
import type { OutcomeKind } from '../../types/inventory';
import type { RecipeHistoryItem } from '../../types/history';

const FOOD_BY_SLUG = new Map(FOOD_ITEMS.map((f) => [f.slug, f] as const));

export interface InventoryRow {
  id: number; food_item_id: number | null; food_item_slug: string | null;
  name: string; quantity_g: number; storage_method: StorageClass;
  added_date: string; estimated_expiry: string | null; status: string;
  created_at: string;
  user_reduce_days: number;   // C.1: user caution subtraction (0 = none)
  tip_applied: number;        // 0/1: user ticked "Applied tip" at add time
  muted_until: string | null; // C.4: reminder snooze ("still have"); C.7 reads it to skip notifications
  name_tamil: string | null;        // joined from food_items (display aid; unreviewed Tamil)
  price_per_unit_inr: number | null; // joined from food_items (₹ estimate; kg-priced items only at call sites)
  unit: string | null;              // joined from food_items ('piece'-priced items never get mass-derived ₹)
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
  quantityG: number;                    // grams; see parseQuantityToGrams / default 500. EXCEPTION: unit='piece' rows store the piece COUNT here (eggs, coconut, idli/chapati leftovers) — mass is meaningless there and call sites must branch on joined food_items.unit.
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

// ── C.5 Inventory CRUD + expiry recompute ────────────────────────────────────
// Spec corrections (documented in decision-log "latest, 18"):
//  - Async signatures became synchronous (the whole DB layer is expo-sqlite sync).
//  - getActiveInventory computes daysRemaining in JS via daysBetween (whole days,
//    floor semantics matching the C.1 engine). The spec's julianday('now') CAST AS
//    INTEGER truncates toward zero on fractional diffs — off-by-one vs the engine.
//  - Ordering: non-frozen first, most urgent first; unknown expiry LAST among the
//    non-frozen (the spec's literal ORDER BY days_remaining ASC sorts NULLs first
//    in SQLite — that would claim unknowns are most urgent, which they are not);
//    frozen last per spec.
//  - getExpiringSoon INCLUDES overdue items (most urgent, not dropped) and INCLUDES
//    C.4-snoozed items — muted_until delays notifications (C.7), never hides data.
//  - removeInventoryItem hard-deletes the row AND its outcome rows in one transaction
//    (the spec's bare DELETE leaves outcomes referencing a deleted inventory row —
//    inner joins would silently drop them from every tally, and undoOutcome would
//    report success against a missing parent). Only reachable for zero-impact rows:
//    used/tossed items never appear in the inventory UI, the remove path.
//  - updateInventoryItem recomputes estimated_expiry ONLY when one of the three
//    expiry drivers (storageMethod / userReduceDays / tipApplied) changes, and always
//    from the ORIGINAL added_date — never from today (spec Step 1).
//  - Free-text items (food_item_id NULL) carry no shelf-life basis → recompute yields
//    null expiry (unknown is reported as unknown, never invented).

export interface InventoryItemWithDays extends InventoryRow {
  daysRemaining: number | null;   // null = unknown lifetime (no urgency claim)
}

const clampReduceDays = (n: number): number => Math.max(0, Math.min(2, Math.floor(Number.isFinite(n) ? n : 0)));

function shelfLifeBasis(db: SQLiteDatabase, foodItemId: number) {
  const row = db.getFirstSync<{ slug: string | null; sc: number | null; sf: number | null; sz: number | null }>(
    'SELECT slug, shelf_life_counter_days AS sc, shelf_life_fridge_days AS sf, shelf_life_freezer_days AS sz FROM food_items WHERE id = ?',
    [foodItemId]
  );
  if (!row) return null;
  const seedItem = row.slug ? FOOD_BY_SLUG.get(row.slug) : undefined;
  return { shelfLifeCounterDays: row.sc, shelfLifeFridgeDays: row.sf, shelfLifeFreezerDays: row.sz, storageTipMultiplier: seedItem?.storageTipMultiplier ?? null };
}

/** Spec C.5 add-flow Step 1–2 lives here; store layer performs Step 3 (refresh stores). */
export function updateInventoryItem(
  db: SQLiteDatabase,
  inventoryId: number,
  updates: Partial<{ quantityG: number; storageMethod: StorageClass; userReduceDays: number; tipApplied: boolean }>,
): boolean {
  const current = db.getFirstSync<{
    food_item_id: number | null; quantity_g: number; storage_method: StorageClass;
    added_date: string; tip_applied: number; user_reduce_days: number;
  }>(
    'SELECT food_item_id, quantity_g, storage_method, added_date, tip_applied, user_reduce_days FROM inventory WHERE id = ?',
    [inventoryId]
  );
  if (!current) return false; // unknown id → zero writes, caller decides what to say

  const quantityG = updates.quantityG !== undefined
    ? Math.max(0, Number.isFinite(updates.quantityG) ? updates.quantityG : 0)
    : current.quantity_g;
  const storage = updates.storageMethod ?? current.storage_method;
  const reduceDays = updates.userReduceDays !== undefined ? clampReduceDays(updates.userReduceDays) : current.user_reduce_days;
  const tipApplied = updates.tipApplied !== undefined ? updates.tipApplied : current.tip_applied === 1;

  // Expiry recompute — ONLY when an expiry driver changed; ALWAYS from the original added_date.
  const expiryDriverChanged = updates.storageMethod !== undefined || updates.userReduceDays !== undefined || updates.tipApplied !== undefined;
  let estimated: string | null | undefined; // undefined = leave column untouched
  if (expiryDriverChanged) {
    const basis = current.food_item_id != null ? shelfLifeBasis(db, current.food_item_id) : null;
    const r = calculateShelfLife({ foodItem: basis ?? {}, storageMethod: storage, addedDate: current.added_date, userReduceDays: reduceDays, tipApplied });
    estimated = r.baseShelfLifeDays == null ? null : r.estimatedExpiryDate;
  }

  const nowIso = new Date().toISOString();
  if (estimated === undefined) {
    db.runSync(
      'UPDATE inventory SET quantity_g = ?, storage_method = ?, user_reduce_days = ?, tip_applied = ?, updated_at = ? WHERE id = ?',
      [quantityG, storage, reduceDays, tipApplied ? 1 : 0, nowIso, inventoryId]
    );
  } else {
    db.runSync(
      'UPDATE inventory SET quantity_g = ?, storage_method = ?, estimated_expiry = ?, user_reduce_days = ?, tip_applied = ?, updated_at = ? WHERE id = ?',
      [quantityG, storage, estimated, reduceDays, tipApplied ? 1 : 0, nowIso, inventoryId]
    );
  }
  return true;
}

/** Hard delete for "added by mistake" — an outcome is NOT recorded; dependent rows go too (see header). */
export function removeInventoryItem(db: SQLiteDatabase, inventoryId: number): boolean {
  const row = db.getFirstSync<{ id: number }>('SELECT id FROM inventory WHERE id = ?', [inventoryId]);
  if (!row) return false;
  db.execSync('BEGIN');
  try {
    db.runSync('DELETE FROM outcomes WHERE inventory_id = ?', [inventoryId]);
    db.runSync('DELETE FROM inventory WHERE id = ?', [inventoryId]);
    db.execSync('COMMIT');
    return true;
  } catch (err) {
    db.execSync('ROLLBACK');
    throw err;
  }
}

const byUrgency = (a: InventoryItemWithDays, b: InventoryItemWithDays): number => {
  const af = a.storage_method === 'freezer' ? 1 : 0, bf = b.storage_method === 'freezer' ? 1 : 0;
  if (af !== bf) return af - bf;                     // non-frozen first, frozen last (spec)
  if (a.daysRemaining == null && b.daysRemaining == null) return a.id - b.id;
  if (a.daysRemaining == null) return 1;             // unknown last — not "most urgent"
  if (b.daysRemaining == null) return -1;
  return a.daysRemaining - b.daysRemaining || a.id - b.id;
};

export function getActiveInventory(db: SQLiteDatabase): InventoryItemWithDays[] {
  const today = todayISO();
  return listInventory(db)
    .map((r) => ({ ...r, daysRemaining: r.estimated_expiry ? daysBetween(today, r.estimated_expiry) : null }))
    .sort(byUrgency);
}

/** Use-Soon feed: overdue items first (they are the most urgent), unknown lifetimes excluded. */
export function getExpiringSoon(db: SQLiteDatabase, maxDays = 7): InventoryItemWithDays[] {
  const cutoff = addDays(todayISO(), maxDays);
  return getActiveInventory(db).filter((r) => r.estimated_expiry != null && r.estimated_expiry <= cutoff);
}

export function listInventory(db: SQLiteDatabase): InventoryRow[] {
  return db.getAllSync<InventoryRow>(
    `SELECT i.id, i.food_item_id, f.slug AS food_item_slug, i.name, i.quantity_g, i.storage_method,
            i.added_date, i.estimated_expiry, i.status, i.user_reduce_days, i.tip_applied, i.muted_until,
            i.created_at,
            f.name_tamil AS name_tamil, f.price_per_unit_inr AS price_per_unit_inr, f.unit AS unit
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

/** E.5 row 5 — warn-not-block duplicate check: how many ACTIVE rows of this seed item were added THIS DAY (local date). */
export function countActiveAddedToday(db: SQLiteDatabase, slug: string, dateISO: string): number {
  const row = db.getFirstSync<{ c: number }>(
    "SELECT COUNT(*) AS c FROM inventory i JOIN food_items f ON f.id = i.food_item_id WHERE f.slug = ? AND i.status = 'active' AND i.added_date = ?",
    [slug, dateISO]
  );
  return row?.c ?? 0;
}

export function logOutcome(
  db: SQLiteDatabase,
  inventoryId: number,
  outcome: OutcomeKind,
  associatedRecipeId?: number | null,
  manageTransaction = true,
): LogOutcomeResult {
  const nowIso = new Date().toISOString();
  // E.1 — the outcome insert and the inventory status/snooze update are ONE transaction:
  // either both land or neither does (partial writes are impossible; UI resyncs on failure).
  if (manageTransaction) db.execSync('BEGIN');
  try {

    // Step 1 — idempotency: used/tossed/expired are terminal. 'frozen' keeps the item
    // active (storage flip only), so used-after-freeze is naturally allowed (the
    // "frozen → used relog" case dissolves into normal operation).
    const current = db.getFirstSync<{
      status: string;
      added_date: string;
      storage_method: StorageClass;
      food_item_id: number | null;
      tip_applied: number;
      user_reduce_days: number;
    }>(
      'SELECT status, added_date, storage_method, food_item_id, tip_applied, user_reduce_days FROM inventory WHERE id = ?',
      [inventoryId]
    );
    if (!current) {
      if (manageTransaction) db.execSync('ROLLBACK');
      return { outcomeId: null, undoToken: null, alreadyLogged: false };
    }
    if (TERMINAL_STATUS.has(current.status)) {
      const existing = db.getFirstSync<{ id: number }>(
        'SELECT id FROM outcomes WHERE inventory_id = ? ORDER BY id DESC LIMIT 1',
        [inventoryId]
      );
      if (manageTransaction) db.execSync('ROLLBACK');
      return { outcomeId: existing?.id ?? null, undoToken: null, alreadyLogged: true };
    }

    // Step 2 — food item for price/CO₂e (may be null for free-text items)
    const item = db.getFirstSync<{ quantity_g: number; food_item_slug: string | null; price: number | null; co2e: number | null; unit: string | null }>(
      `SELECT i.quantity_g, f.slug AS food_item_slug, f.price_per_unit_inr AS price, f.co2e_per_kg AS co2e, f.unit AS unit
         FROM inventory i LEFT JOIN food_items f ON f.id = i.food_item_id WHERE i.id = ?`,
      [inventoryId]
    );

    // Step 3 — per-item impact (C.3 engine; piece-priced rows: count × per-piece price, mass excluded — never invented)
    const impact = calculateOutcomeImpact(outcome, item?.quantity_g ?? 0, item?.price, item?.co2e, item?.unit);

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
      const basis = current.food_item_id != null ? shelfLifeBasis(db, current.food_item_id) : null;
      const shelfLife = calculateShelfLife({
        foodItem: basis ?? {},
        storageMethod: 'freezer',
        addedDate: current.added_date,
        userReduceDays: current.user_reduce_days,
        tipApplied: current.tip_applied === 1,
        allowFreezerFallback: false,
      });
      const newExpiry = shelfLife.baseShelfLifeDays == null ? null : shelfLife.estimatedExpiryDate;
      db.runSync("UPDATE inventory SET storage_method = 'freezer', estimated_expiry = ?, updated_at = ? WHERE id = ?", [newExpiry, nowIso, inventoryId]);
    } else if (outcome === 'still_have') {
      db.runSync('UPDATE inventory SET muted_until = ?, updated_at = ? WHERE id = ?', [addDays(todayISO(), 2), nowIso, inventoryId]);
    }
    // partial_used: status stays active, nothing else changes (unknown portion).

    if (manageTransaction) db.execSync('COMMIT');
    return { outcomeId, undoToken: `undo-${outcomeId}-${Date.now()}`, alreadyLogged: false };
  } catch (err) {
    if (manageTransaction) {
      try { db.execSync('ROLLBACK'); } catch { /* nothing to roll back */ }
    }
    throw err;
  }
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
  db.execSync('BEGIN');
  try {
    db.runSync('DELETE FROM outcomes WHERE id = ?', [outcomeId]);

    if (o.outcome === 'used' || o.outcome === 'tossed') {
      db.runSync("UPDATE inventory SET status = 'active', updated_at = ? WHERE id = ?", [nowIso, o.inventory_id]);
    } else if (o.outcome === 'frozen') {
      const row = db.getFirstSync<{
        added_date: string;
        food_item_id: number | null;
        tip_applied: number;
        user_reduce_days: number;
      }>(
        'SELECT added_date, food_item_id, tip_applied, user_reduce_days FROM inventory WHERE id = ?',
        [o.inventory_id]
      );
      const basis = row?.food_item_id != null ? shelfLifeBasis(db, row.food_item_id) : null;
      const shelfLife = calculateShelfLife({
        foodItem: basis ?? {},
        storageMethod: 'freezer',
        addedDate: row?.added_date ?? todayISO(),
        userReduceDays: row?.user_reduce_days ?? 0,
        tipApplied: row?.tip_applied === 1,
        allowFreezerFallback: false,
      });
      const newExpiry = shelfLife.baseShelfLifeDays == null ? null : shelfLife.estimatedExpiryDate;
      db.runSync("UPDATE inventory SET status = 'active', estimated_expiry = ?, updated_at = ? WHERE id = ?", [newExpiry, nowIso, o.inventory_id]);
    } else if (o.outcome === 'still_have') {
      db.runSync('UPDATE inventory SET muted_until = NULL, updated_at = ? WHERE id = ?', [nowIso, o.inventory_id]);
    }
    db.execSync('COMMIT');
  } catch (err) {
    try { db.execSync('ROLLBACK'); } catch { /* nothing to roll back */ }
    throw err;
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

/**
 * C.9 — distinct calendar dates in the last `days` where ANY activity happened:
 * at least one outcome logged (any type) or at least one inventory item added.
 * Rolling window only — there is no all-time streak anywhere in this app.
 */
export function listRecentActiveDates(db: SQLiteDatabase, days = 7): string[] {
  const cutoff = addDays(todayISO(), -(days - 1));
  const rows = db.getAllSync<{ d: string }>(
    `SELECT DISTINCT date(outcome_date) AS d FROM outcomes WHERE outcome_date >= ?
     UNION
     SELECT DISTINCT date(added_date) AS d FROM inventory WHERE added_date >= ?`,
    [cutoff, cutoff]
  );
  return rows.map((r) => r.d);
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
    'SELECT recipe_id FROM recipe_history ORDER BY created_at DESC, id DESC LIMIT ?',
    [limit]
  );
  return rows.map((r) => r.recipe_id);
}

// ── C.6 Recipe History ───────────────────────────────────────────────────────
// Spec corrections (documented in decision-log "latest, 18"):
//  - markRecipeCooked is synchronous (sync DB layer) and returns
//    { historyId, outcomesLogged } — additive, useful for toast/telemetry; spec's
//    Promise<void> carried no value.
//  - recipe_history.ingredients_used stores the caller's array verbatim
//    ([{foodItemId, name}], camelCase). Quantities are NEVER fabricated — the screen
//    only knows what it matched; null / absent quantity stays absent.
//  - Step 2 match per ingredient = earliest-expiry ACTIVE item for that food_item_id
//    (ties by id): cooking consumes the most perishable stock first, consistent with
//    the app's expiring-first philosophy. Spec said "find inventory item … if found";
//    one item per ingredient, as written.
//  - Step 3 (store refreshes incl. impact tallies — C.4 Step 6) lives in
//    recipeStore.markRecipeCooked, not here: this layer writes, the store layer renders.

export interface MarkRecipeCookedInput {
  recipeId?: number;          // pass either id...
  recipeSlug?: string;        // ...or slug (resolved via getRecipeIdBySlug). Screens route by slug.
  ingredientsUsed: Array<{ foodItemId: number; name: string }>;   // numeric food_items ids (not slugs)
  wasSuggested: boolean;
}

/** Resolve a recipes.slug to its integer id. null when not present (curated seed not run?). */
export function getRecipeIdBySlug(db: SQLiteDatabase, slug: string): number | null {
  return db.getFirstSync<{ id: number }>('SELECT id FROM recipes WHERE slug = ?', [slug])?.id ?? null;
}

export interface MarkRecipeCookedResult { historyId: number; outcomesLogged: number }

export function markRecipeCooked(db: SQLiteDatabase, input: MarkRecipeCookedInput): MarkRecipeCookedResult {
  const recipeId = input.recipeId ?? (input.recipeSlug ? getRecipeIdBySlug(db, input.recipeSlug) : null);
  if (recipeId == null) throw new Error(`[recipes] markRecipeCooked: no recipe row for slug '${input.recipeSlug}'`);
  const nowIso = new Date().toISOString();
  db.execSync('BEGIN');
  try {
    const res = db.runSync(
      `INSERT INTO recipe_history (recipe_id, date_cooked, ingredients_used, was_app_suggested, created_at)
       VALUES (?,?,?,?,?)`,
      [recipeId, todayISO(), JSON.stringify(input.ingredientsUsed), input.wasSuggested ? 1 : 0, nowIso]
    );
    const historyId = Number(res.lastInsertRowId);

    let outcomesLogged = 0;
    for (const ing of input.ingredientsUsed) {
      const fid = ing?.foodItemId;
      if (typeof fid !== 'number' || !Number.isFinite(fid)) continue; // pantry/free-text — no inventory link
      const match = db.getFirstSync<{ id: number }>(
        `SELECT id FROM inventory
          WHERE food_item_id = ? AND status = 'active'
          ORDER BY estimated_expiry IS NULL, estimated_expiry ASC, id ASC
          LIMIT 1`,
        [fid]
      );
      if (!match) continue; // nothing in pantry — history row still records the cook
      const r = logOutcome(db, match.id, 'used', recipeId, false);
      if (!r.alreadyLogged && r.outcomeId != null) outcomesLogged += 1;
    }
    db.execSync('COMMIT');
    return { historyId, outcomesLogged };
  } catch (err) {
    try { db.execSync('ROLLBACK'); } catch { /* nothing to roll back */ }
    throw err;
  }
}


/** Last N cooked recipes, joined for display + slug routing. Backs recipeStore.loadHistory. */
export function getRecentlyCooked(db: SQLiteDatabase, limit = 5): RecipeHistoryItem[] {
  const rows = db.getAllSync<{ id: number; slug: string; date_cooked: string; user_rating: number | null; was_app_suggested: number }>(
    `SELECT h.id, r.slug AS slug, h.date_cooked, h.user_rating, h.was_app_suggested
       FROM recipe_history h JOIN recipes r ON r.id = h.recipe_id
      ORDER BY h.created_at DESC, h.id DESC LIMIT ?`,
    [limit]
  );
  return rows.map((r) => ({
    id: r.id,
    recipeSlug: r.slug,
    dateCooked: r.date_cooked,
    userRating: r.user_rating,
    wasAppSuggested: r.was_app_suggested === 1,
  }));
}
