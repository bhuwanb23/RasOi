import type { SQLiteDatabase } from 'expo-sqlite';
import { DDL, USER_VERSION } from './schema';
import { seedIfNeeded } from './seed';

/** onInit for <SQLiteProvider onInit>. Runs once before first render. */
export async function migrateAndSeed(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current === 6) {
    // v7 (E.6): additive composite index for the duplicate-add check (food_item_id, added_date).
    await db.execAsync('BEGIN');
    try {
      await db.execAsync('CREATE INDEX IF NOT EXISTS idx_inventory_item_date ON inventory(food_item_id, added_date);');
      await db.execAsync('PRAGMA user_version = 7;');
      await db.execAsync('COMMIT');
    } catch (err) {
      await db.execAsync('ROLLBACK');
      throw err;
    }
    return migrateAndSeed(db); // re-enter: now current === 7
  }
  if (current === 5) {
    // v6 (D.6): ai_recipe_cache — additive cache table for optional Gemini generations.
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(`CREATE TABLE IF NOT EXISTS ai_recipe_cache (
        ingredient_hash TEXT PRIMARY KEY,
        recipe_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );`);
      await db.execAsync('PRAGMA user_version = 6;');
      await db.execAsync('COMMIT');
    } catch (err) {
      await db.execAsync('ROLLBACK');
      throw err;
    }
    return migrateAndSeed(db); // re-enter: now current === 6
  }
  if (current === 4) {
    // v5 (C.4): outcomes.outcome CHECK gains 'still_have' (SQLite cannot ALTER a CHECK —
    // recreate the table, copying every row) + inventory gains muted_until (additive).
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(`CREATE TABLE IF NOT EXISTS outcomes_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        inventory_id INTEGER NOT NULL REFERENCES inventory(id),
        outcome TEXT NOT NULL CHECK (outcome IN ('used','frozen','tossed','partial_used','still_have')),
        outcome_date TEXT NOT NULL,
        kg_involved REAL NOT NULL DEFAULT 0,
        kg_counted REAL NOT NULL DEFAULT 0,
        rupee_value_est REAL NOT NULL DEFAULT 0,
        co2e_scenario_kg REAL NOT NULL DEFAULT 0,
        associated_recipe_id INTEGER REFERENCES recipes(id),
        created_at TEXT NOT NULL
      );`);
      await db.execAsync('INSERT INTO outcomes_new SELECT id, inventory_id, outcome, outcome_date, kg_involved, kg_counted, rupee_value_est, co2e_scenario_kg, associated_recipe_id, created_at FROM outcomes;');
      await db.execAsync('DROP TABLE outcomes;');
      await db.execAsync('ALTER TABLE outcomes_new RENAME TO outcomes;');
      await db.execAsync('CREATE INDEX IF NOT EXISTS idx_outcomes_date ON outcomes(outcome_date);');
      await db.execAsync('ALTER TABLE inventory ADD COLUMN muted_until TEXT');
      await db.execAsync('PRAGMA user_version = 5;');
      await db.execAsync('COMMIT');
    } catch (err) {
      await db.execAsync('ROLLBACK');
      throw err;
    }
    return migrateAndSeed(db); // re-enter: now current === 5
  }
  if (current === 3) {
    // v4 (C.1): add user_reduce_days in place — no data existed, but ALTER is honest and cheap.
    await db.execAsync('BEGIN');
    try {
      await db.execAsync('ALTER TABLE inventory ADD COLUMN user_reduce_days INTEGER NOT NULL DEFAULT 0');
      await db.execAsync('PRAGMA user_version = 4;');
      await db.execAsync('COMMIT');
    } catch (err) {
      await db.execAsync('ROLLBACK');
      throw err;
    }
    return migrateAndSeed(db); // re-enter: now current === 4
  }
  if (current < 3) {
    // Dev-stage migration: v1/v2 are pre-release layouts; no production data ever existed.
    // v2 → v3: category CHECK extended to 'cooked'.
    await db.execAsync('BEGIN');
    try {
      for (const t of ['outcomes','recipe_history','weekly_summary','inventory','recipes','food_items','settings','meta','ai_recipe_cache']) {
        await db.execAsync(`DROP TABLE IF EXISTS ${t};`);
      }
      await db.execAsync(DDL);
      await db.execAsync(`PRAGMA user_version = ${USER_VERSION};`);
      await db.execAsync('COMMIT');
    } catch (err) {
      await db.execAsync('ROLLBACK');
      throw err;
    }
  } else {
    await db.execAsync(DDL); // IF NOT EXISTS — idempotent
  }
  await seedIfNeeded(db);
}
