/**
 * Idempotent dev seed (wipe + reload; dev DBs only — no production data exists).
 * Runs inside one transaction. Recipe ingredient slugs are rewritten to integer FKs here.
 * Stable id order = FOOD_ITEMS array order. Never reorder that array without bumping USER_VERSION.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import { FOOD_ITEMS } from '../data/foodItems';
import { RECIPES } from '../data/recipes';
import { todayISO } from '../utils/dateHelpers';

const SEED_VERSION = '3'; // A.7 dataset (6 Dec): 50 items incl. cooked dishes, 30 recipes

export async function seedIfNeeded(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM meta WHERE key = 'seed_version'");
  if (row?.value === SEED_VERSION) return;

  const inventoryCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM inventory');
  const historyCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM recipe_history');
  if ((inventoryCount?.count ?? 0) > 0 || (historyCount?.count ?? 0) > 0) {
    throw new Error(
      `[seed] Refusing to replace catalog seed ${row?.value ?? 'unknown'} with user data present. ` +
      'Migrate food-item and recipe references before changing SEED_VERSION.',
    );
  }

  const now = todayISO();
  await db.execAsync('BEGIN');
  try {
    await db.execAsync('DELETE FROM recipes; DELETE FROM food_items;');
    const slugToId = new Map<string, number>();

    for (const f of FOOD_ITEMS) {
      const res = await db.runAsync(
        `INSERT INTO food_items (slug, name, name_tamil, category, unit, price_per_unit_inr,
           shelf_life_counter_days, shelf_life_fridge_days, shelf_life_freezer_days,
           co2e_per_kg, co2e_category, co2e_note, storage_tip)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [f.slug, f.name, f.nameTamil ?? null, f.category, f.unit, f.pricePerUnitInr,
         f.shelfLifeCounterDays, f.shelfLifeFridgeDays, f.shelfLifeFreezerDays,
         f.co2ePerKg, f.co2eCategory, f.co2eNote ?? null, f.storageTip ?? null]
      );
      slugToId.set(f.slug, Number(res.lastInsertRowId));
    }

    for (const r of RECIPES) {
      const ingredients = r.ingredients.map((i) => ({
        food_item_id: i.foodItemId ? slugToId.get(i.foodItemId) ?? null : null,
        name: i.name,
        quantity_g: i.quantityG ?? null,
        qty: i.qty,
        optional: !i.required,
      }));
      await db.runAsync(
        `INSERT INTO recipes (slug, name, name_tamil, ingredients, steps, cook_time_minutes,
           is_use_it_up, tags, source, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [r.slug, r.name, r.nameTamil ?? null, JSON.stringify(ingredients),
         JSON.stringify(r.steps), r.timeMin, 1, JSON.stringify(r.tags), r.source, now]
      );
    }

    await db.runAsync("INSERT OR REPLACE INTO meta (key, value) VALUES ('seed_version', ?)", [SEED_VERSION]);
    await db.runAsync("INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded_at', ?)", [now]);
    await db.execAsync('COMMIT');
  } catch (err) {
    await db.execAsync('ROLLBACK');
    throw err;
  }
}
