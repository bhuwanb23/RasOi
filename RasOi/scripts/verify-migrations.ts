/**
 * Database boot and seed safety verification.
 * Uses the production migration/seed functions against better-sqlite3.
 */
import Database from 'better-sqlite3';
import { DDL, USER_VERSION } from '../src/lib/database/schema';
import { migrateAndSeed } from '../src/lib/database/migrations';
import { seedIfNeeded } from '../src/lib/database/seed';

const assert = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`ok — ${message}`);
};

const adapt = (raw: Database.Database): any => ({
  execAsync: async (sql: string) => raw.exec(sql),
  getFirstAsync: async <T>(sql: string, params: unknown[] = []) => raw.prepare(sql).get(...params) as T | undefined ?? null,
  runAsync: async (sql: string, params: unknown[] = []) => {
    const result = raw.prepare(sql).run(...params);
    return { lastInsertRowId: Number(result.lastInsertRowid), changes: result.changes };
  },
});

async function main(): Promise<void> {
  const fresh = new Database(':memory:');
  await migrateAndSeed(adapt(fresh));
  assert((fresh.prepare('PRAGMA user_version').get() as { user_version: number }).user_version === USER_VERSION, 'fresh database reaches current schema version');
  assert((fresh.prepare('SELECT COUNT(*) AS count FROM food_items').get() as { count: number }).count === 50, 'fresh database seeds all food items');
  assert((fresh.prepare('SELECT COUNT(*) AS count FROM recipes').get() as { count: number }).count === 30, 'fresh database seeds all curated recipes');

  const protectedDb = new Database(':memory:');
  protectedDb.exec(DDL);
  protectedDb.prepare("INSERT INTO meta (key, value) VALUES ('seed_version', '2')").run();
  protectedDb.prepare(
    `INSERT INTO inventory (name, quantity_g, storage_method, added_via, status, added_date, created_at, updated_at)
     VALUES ('User item', 500, 'fridge', 'manual', 'active', '2026-12-08', '2026-12-08T00:00:00.000Z', '2026-12-08T00:00:00.000Z')`,
  ).run();
  let refused = false;
  try {
    await seedIfNeeded(adapt(protectedDb));
  } catch (error) {
    refused = error instanceof Error && error.message.includes('user data present');
  }
  assert(refused, 'seed refresh refuses to delete a catalog while user inventory exists');

  console.log('Migration verification: ALL GREEN');
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});
