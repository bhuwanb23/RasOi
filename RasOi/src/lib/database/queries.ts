/** All DB access — db-first, async (expo-sqlite). SQLite is the truth; stores are UI caches. */
import type { SQLiteDatabase } from 'expo-sqlite';
import { addDays, todayISO } from '../utils/dateHelpers';
import { calculateShelfLife } from '../engines/shelfLife';
import { FOOD_ITEMS } from '../data/foodItems';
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

const OUTCOME_STATUS: Record<OutcomeKind, 'used' | 'frozen' | 'tossed' | null> = {
  used: 'used',
  frozen: 'frozen',
  tossed: 'tossed',
  partial_used: null, // unknown portion — stays active; nothing counted as resolved
};

export function logOutcome(db: SQLiteDatabase, inventoryId: number, outcome: OutcomeKind, associatedRecipeId?: number | null): void {
  const nowIso = new Date().toISOString();
  const item = db.getFirstSync<{ quantity_g: number; price: number | null; co2e: number | null }>(
    `SELECT i.quantity_g, f.price_per_unit_inr AS price, f.co2e_per_kg AS co2e
       FROM inventory i LEFT JOIN food_items f ON f.id = i.food_item_id WHERE i.id = ?`,
    [inventoryId]
  );
  const kg = (item?.quantity_g ?? 0) / 1000;
  const counts = outcome === 'used' || outcome === 'frozen';
  const kgCounted = counts ? kg : 0;                       // tossed/partial: 0 — never "saved"
  const rupee = counts && item?.price != null ? kg * item.price : 0;
  const co2e = counts && item?.co2e != null ? kg * item.co2e : 0;

  db.runSync(
    `INSERT INTO outcomes (inventory_id, outcome, outcome_date, kg_involved, kg_counted, rupee_value_est, co2e_scenario_kg, associated_recipe_id, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [inventoryId, outcome, todayISO(), kg, kgCounted, rupee, co2e, associatedRecipeId ?? null, nowIso]
  );
  const newStatus = OUTCOME_STATUS[outcome];
  if (newStatus) db.runSync("UPDATE inventory SET status = ?, updated_at = ? WHERE id = ?", [newStatus, nowIso, inventoryId]);
}

export interface ImpactRaw {
  itemsCaptured: number; itemsUsed: number; itemsFrozen: number; itemsTossed: number; itemsPartialUsed: number;
  valueFoodUsedInr: number;         // used/frozen outcomes only — "value of food cooked from stock (est.)"
  kgCounted: number;
  co2eScenarioKgMax: number;        // Σ kg × OWID factor; displacement 0–100% → reported as range [0, max]
  usedWithoutCO2eFactor: number;    // used rows missing a verified factor — excluded, never guessed
}

export function getImpactRaw(db: SQLiteDatabase, periodDays?: number): ImpactRaw {
  const since = periodDays ? addDays(todayISO(), -periodDays) : null;
  const params: string[] = since ? [since] : [];
  const whereDate = (col: string) => (since ? ` AND ${col} >= ?` : '');

  const captured = db.getFirstSync<{ n: number }>(
    `SELECT COUNT(*) AS n FROM inventory WHERE 1=1${whereDate('added_date')}`, params
  )?.n ?? 0;

  const rows = db.getAllSync<{ outcome: string; rupee: number; co2e: number; no_factor: number }>(
    `SELECT o.outcome AS outcome, o.rupee_value_est AS rupee, o.co2e_scenario_kg AS co2e,
            (f.co2e_per_kg IS NULL) AS no_factor
       FROM outcomes o
       JOIN inventory i ON i.id = o.inventory_id
       LEFT JOIN food_items f ON f.id = i.food_item_id
      WHERE 1=1${whereDate('o.outcome_date')}`,
    params
  );

  const t: ImpactRaw = { itemsCaptured: captured, itemsUsed: 0, itemsFrozen: 0, itemsTossed: 0, itemsPartialUsed: 0, valueFoodUsedInr: 0, kgCounted: 0, co2eScenarioKgMax: 0, usedWithoutCO2eFactor: 0 };
  for (const r of rows) {
    if (r.outcome === 'used') t.itemsUsed += 1;
    else if (r.outcome === 'frozen') t.itemsFrozen += 1;
    else if (r.outcome === 'tossed') t.itemsTossed += 1;
    else if (r.outcome === 'partial_used') t.itemsPartialUsed += 1;
    if (r.outcome === 'used' || r.outcome === 'frozen') {
      t.valueFoodUsedInr += r.rupee;
      t.co2eScenarioKgMax += r.co2e;
      if (r.no_factor) t.usedWithoutCO2eFactor += 1;
    }
  }
  return t;
}
