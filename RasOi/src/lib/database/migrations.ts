import type { SQLiteDatabase } from 'expo-sqlite';
import { DDL, USER_VERSION } from './schema';
import { seedIfNeeded } from './seed';

/** onInit for <SQLiteProvider onInit>. Runs once before first render. */
export async function migrateAndSeed(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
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
      for (const t of ['outcomes','recipe_history','weekly_summary','inventory','recipes','food_items','settings','meta']) {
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
