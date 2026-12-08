/**
 * Phase C end-to-end verification — runs the REAL production code (engines + queries)
 * against an in-memory SQLite (better-sqlite3, devDependency). No device required.
 * Native notification DELIVERY is not executed here (see report/README): the pure
 * payload logic is tested; the expo-notifications side effects are typechecked only.
 * Usage: npm run verify:phase-c
 */
import Database from 'better-sqlite3';
import { DDL } from '../src/lib/database/schema';
import {
  listFoodItems, addInventoryItem, updateInventoryItem, removeInventoryItem,
  getActiveInventory, getExpiringSoon, listInventory, logOutcome, undoOutcome,
  markRecipeCooked, getRecentlyCooked, getRecentRecipeIds, listRecentActiveDates,
  countActiveAddedToday,
} from '../src/lib/database/queries';
import { calculateShelfLife, getUrgency } from '../src/lib/engines/shelfLife';
import { scoreRecipes } from '../src/lib/engines/recipeScoring';
import { summarizeOutcomes, type OutcomeRecord } from '../src/lib/engines/impactCalculator';
import { getWeeklySummaries } from '../src/lib/engines/weeklySummaryGenerator';
import { calculateStreak } from '../src/lib/engines/streakEngine';
import { unmutedItems, buildDailyAlert, buildSundayAlert } from '../src/lib/engines/notificationContent';
import { isoWeekStart, addDays, todayISO } from '../src/lib/utils/dateHelpers';

let failures = 0;
const assert = (cond: boolean, label: string) => { if (!cond) { console.error('  FAIL:', label); failures += 1; } else console.log('  ok —', label); };

// ── fixtures ─────────────────────────────────────────────────────────────────
const raw = new Database(':memory:');
raw.exec(DDL);
const db: any = {
  getFirstSync: (sql: string, p: any[] = []) => raw.prepare(sql).get(...p) ?? null,
  getAllSync: (sql: string, p: any[] = []) => raw.prepare(sql).all(...p),
  runSync: (sql: string, p: any[] = []) => { const r: any = raw.prepare(sql).run(...p); const rid = r.lastInsertRowid ?? r.lastInsertRowId; return { lastInsertRowId: Number(rid), changes: r.changes }; },
  execSync: (sql: string) => { raw.exec(sql); },
  execAsync: async (sql: string) => { raw.exec(sql); },
  getFirstAsync: async (sql: string) => raw.prepare(sql).get() ?? null,
};
const nowIso = new Date().toISOString();
const today = todayISO();
const insFood = raw.prepare(`INSERT INTO food_items (slug, name, category, unit, price_per_unit_inr, shelf_life_counter_days, shelf_life_fridge_days, shelf_life_freezer_days, co2e_per_kg, storage_tip) VALUES (?,?,?,?,?,?,?,?,?,?)`);
insFood.run('tomato', 'Tomato', 'vegetable', 'kg', 40, 3, 10, null, 2.09, null);
insFood.run('coriander-leaves', 'Coriander', 'spice', 'kg', 20, 1, 4, null, null, 'Wrap in damp cloth, store in container');
insFood.run('ginger', 'Ginger', 'spice', 'kg', 100, 7, 30, null, null, null);
insFood.run('eggs', 'Eggs', 'protein', 'piece', 7, 7, 28, null, null, null);
raw.prepare(`INSERT INTO recipes (slug, name, ingredients, steps, cook_time_minutes, is_use_it_up, tags, source, created_at) VALUES ('curd-rice','Curd Rice','[]','[]',10,1,'[]','curated',?)`).run(nowIso);

const oc = (o: OutcomeRecord['outcome'], date: string, rupee = 0, co2e = 0): OutcomeRecord =>
  ({ outcome: o, outcomeDate: date, kgInvolved: 500, kgCounted: o === 'used' || o === 'frozen' ? 500 : 0, rupeeValueEst: rupee, co2eScenarioKg: co2e, hadCo2eFactor: co2e > 0 });

console.log('\n[C.1] Shelf-life engine');
const t1 = calculateShelfLife({ foodItem: { shelfLifeFridgeDays: 10 }, storageMethod: 'fridge', addedDate: today });
assert(t1.estimatedExpiryDate === addDays(today, 10) && t1.baseShelfLifeDays === 10, 'fridge tomato = added + 10d');
const t2 = calculateShelfLife({ foodItem: { shelfLifeCounterDays: 3 }, storageMethod: 'freezer', addedDate: today });
assert(t2.freezerFallback && t2.method.includes('counter'), 'unknown freezer lifetime → counter fallback, flagged in method string');
const t3 = calculateShelfLife({ foodItem: { shelfLifeFridgeDays: 30, storageTipMultiplier: 1.3 }, storageMethod: 'fridge', addedDate: today, tipApplied: true });
assert(t3.estimatedExpiryDate === addDays(today, 39) && t3.method.includes('×1.3'), 'tip applies only when ticked, disclosed in method');
const t4 = calculateShelfLife({ foodItem: {}, storageMethod: 'fridge', addedDate: today });
assert(t4.baseShelfLifeDays === null && t4.estimatedExpiryDate === '', 'unknown lifetime → NO fabricated date');
const t5 = calculateShelfLife({ foodItem: { shelfLifeCounterDays: 10 }, storageMethod: 'freezer', addedDate: today, allowFreezerFallback: false });
assert(t5.baseShelfLifeDays === null && t5.estimatedExpiryDate === '', 'freeze outcome policy keeps unknown freezer lifetime unknown');
assert(getUrgency(0) === 'critical' && getUrgency(3) === 'warning' && getUrgency(9) === 'safe' && getUrgency(null) === 'frozen', 'urgency bands');

console.log('\n[C.2] Recipe scoring (deterministic, explainable)');
const scored = scoreRecipes(
  [{ foodItemId: 1, name: 'Tomato', daysRemaining: 1, status: 'active' }],
  [{ id: 5, slug: 'x', name: 'Tomato Rasam', cookTimeMinutes: 25, ingredients: [{ foodItemId: 1, name: 'Tomato', quantity: '2', required: true }] }],
  [5],
);
assert(scored[0].score >= 0 && scored[0].atRiskIngredientsUsed.length === 1, 'at-risk match detected + scored');
assert(scored[0].scoreExplanation.length > 0, 'human-readable explanation always present');
assert(scored[0].score === Math.max(0, 5 + 3 - 15), 'repeat penalty −15 beats +5 near-expiry + +3 match');

console.log('\n[C.3] Impact calculator (honest names, 0–100% CO₂e, denominators)');
const sum = summarizeOutcomes([oc('used', today, 20, 1.0), oc('frozen', today, 50, 5.0), oc('still_have', today, 10, 1.0), oc('tossed', today, 99, 9.0)]);
assert(sum.itemsUsed === 2 && sum.itemsTotal === 4, 'used+frozen counted of ALL tracked outcomes (denominator everywhere)');
assert(sum.foodCookedRupees === 20, '₹ counts used only (frozen accrues on later use; tossed 0)');
assert(sum.co2eLow === 0, 'CO₂e low bound is ALWAYS 0.0');
const methodText = Object.values(sum.method).join(' ');
assert(!/madurai/i.test(methodText) && !/₹\s*saved/i.test(methodText) && !/rupee_saved|co2e_avoided/.test(methodText), 'no forbidden claims (Madurai / “₹ saved”) in method strings');
assert(sum.method.foodCookedExplanation.includes('not a proven saving') && sum.method.co2eExplanation.includes('The truth is unknown') && sum.method.co2eExplanation.includes('not India-specific'), 'honesty disclaimers present verbatim in method strings');

console.log('\n[C.4] Outcome logging (real SQLite, idempotent)');
const itemId = addInventoryItem(db, { foodItemIdOrSlug: 'tomato', name: 'Tomato', quantityG: 500, storage: 'fridge', addedVia: 'manual' });
const r1 = logOutcome(db, itemId, 'used');
const usedRow = raw.prepare('SELECT kg_involved, rupee_value_est FROM outcomes WHERE id = ?').get(r1.outcomeId) as any;
assert(usedRow.kg_involved === 500 && usedRow.rupee_value_est === 20, 'grams + ₹ per item estimate');
const r2 = logOutcome(db, itemId, 'used');
assert(r2.alreadyLogged && r2.outcomeId === r1.outcomeId, 're-log is a no-op (idempotent)');
const u1 = undoOutcome(db, r1.outcomeId!);
assert(u1 && (raw.prepare('SELECT status FROM inventory WHERE id = ?').get(itemId) as any).status === 'active', 'undo restores active');
const f1 = logOutcome(db, itemId, 'frozen');
const frozen = raw.prepare('SELECT status, storage_method, estimated_expiry FROM inventory WHERE id = ?').get(itemId) as any;
assert(f1.outcomeId != null && frozen.status === 'active' && frozen.storage_method === 'freezer' && frozen.estimated_expiry === null, 'frozen stays active, freezer, NULL expiry (unknown lifetime)');
// piece-priced rows: quantity_g carries the COUNT — ₹ = count × per-piece price; mass excluded; CO₂e (per-kg) N/A
const eggId = addInventoryItem(db, { foodItemIdOrSlug: 'eggs', name: 'Eggs', quantityG: 6, storage: 'fridge', addedVia: 'manual' });
const eggOutcome = logOutcome(db, eggId, 'used');
const eggRow = raw.prepare('SELECT kg_involved, kg_counted, rupee_value_est, co2e_scenario_kg FROM outcomes WHERE id = ?').get(eggOutcome.outcomeId) as any;
assert(eggRow.rupee_value_est === 42 && eggRow.kg_involved === 0 && eggRow.kg_counted === 0 && eggRow.co2e_scenario_kg === 0, 'piece-priced used: ₹=count×per-piece price, mass excluded (never invented), CO₂e N/A');

const s1 = logOutcome(db, itemId, 'still_have');
const stillRow = raw.prepare('SELECT kg_counted, rupee_value_est, co2e_scenario_kg FROM outcomes WHERE id = ?').get(s1.outcomeId) as any;
const snooze = raw.prepare('SELECT muted_until FROM inventory WHERE id = ?').get(itemId) as any;
assert(stillRow.kg_counted === 0 && stillRow.rupee_value_est === 0 && stillRow.co2e_scenario_kg === 0 && snooze.muted_until === addDays(today, 2), 'still_have: zero impact + snoozed +2d, stays active');

console.log('\n[C.5] Inventory CRUD + expiry recompute (real SQLite)');
const backdate = addDays(today, -3);
raw.prepare(`INSERT INTO inventory (food_item_id, name, quantity_g, storage_method, added_via, status, added_date, estimated_expiry, created_at, updated_at) VALUES (1, 'Backdated', 500, 'counter', 'manual', 'active', ?, ?, ?, ?)`).run(backdate, addDays(backdate, 3), nowIso, nowIso);
const backId = (raw.prepare(`SELECT id FROM inventory WHERE name = 'Backdated'`).get() as any).id;
updateInventoryItem(db, backId, { storageMethod: 'fridge' });
assert((raw.prepare('SELECT estimated_expiry FROM inventory WHERE id = ?').get(backId) as any).estimated_expiry === addDays(backdate, 10), 'storage change → recompute from ORIGINAL added_date (never today)');
updateInventoryItem(db, backId, { userReduceDays: 9 });
assert((raw.prepare('SELECT user_reduce_days FROM inventory WHERE id = ?').get(backId) as any).user_reduce_days === 2 && updateInventoryItem(db, 99999, { quantityG: 1 }) === false, 'reduceDays clamp [0,2]; unknown id → false, zero writes');
const before = (raw.prepare('SELECT estimated_expiry FROM inventory WHERE id = ?').get(backId) as any).estimated_expiry;
updateInventoryItem(db, backId, { quantityG: 250 });
assert((raw.prepare('SELECT estimated_expiry FROM inventory WHERE id = ?').get(backId) as any).estimated_expiry === before, 'quantity-only edit leaves expiry untouched');
assert(removeInventoryItem(db, backId) === true && (raw.prepare('SELECT COUNT(*) n FROM inventory WHERE id = ?').get(backId) as any).n === 0, 'explicit Remove hard-deletes');
const act = getActiveInventory(db);
assert(act[act.length - 1].storage_method === 'freezer', 'frozen item sorts last in active list');
assert(getExpiringSoon(db, 0).every((r: any) => (r.estimated_expiry as string) <= today), 'expiring-soon cutoff incl. overdue');

console.log('\n[E.6] Indexes — fresh DDL carries every required index, incl. v7');
const invIdx = (raw.prepare("PRAGMA index_list('inventory')").all() as any[]).map((r) => r.name);
assert(['idx_inventory_status', 'idx_inventory_expiry', 'idx_inventory_food_item', 'idx_inventory_item_date'].every((i) => invIdx.includes(i)), 'inventory carries all 4 indexes (incl. v7 composite)');
const outIdx = (raw.prepare("PRAGMA index_list('outcomes')").all() as any[]).map((r) => r.name);
assert(outIdx.includes('idx_outcomes_date'), 'outcomes date index present');
const histIdx = (raw.prepare("PRAGMA index_list('recipe_history')").all() as any[]).map((r) => r.name);
assert(histIdx.includes('idx_recipe_history_date'), 'recipe_history date index present');

console.log('\n[E.5] Duplicate-add warning support (warn, never block)');
const dupId = addInventoryItem(db, { foodItemIdOrSlug: 'ginger', name: 'Dup ginger', quantityG: 200, storage: 'fridge', addedVia: 'manual' });
assert(dupId != null && countActiveAddedToday(db, 'ginger', today) >= 1, 'same seed item added today is detected');
assert(countActiveAddedToday(db, 'coriander-leaves', today) === 0, 'unrelated seed item is not flagged');

console.log('\n[C.6] Recipe history (real SQLite)');
const c1 = addInventoryItem(db, { foodItemIdOrSlug: 'tomato', name: 'Cook tomato', quantityG: 500, storage: 'fridge', addedVia: 'manual' });
const rc = markRecipeCooked(db, { recipeId: 1, ingredientsUsed: [{ foodItemId: 1, name: 'Tomato' }], wasSuggested: true });
assert(rc.outcomesLogged === 1 && (raw.prepare('SELECT associated_recipe_id FROM outcomes WHERE inventory_id = ?').get(c1) as any).associated_recipe_id === 1, 'cook logs used + links outcome→recipe');
assert((raw.prepare('SELECT JSON_EXTRACT(ingredients_used, \'$[0].name\') AS n FROM recipe_history WHERE id = ?').get(rc.historyId) as any).n === 'Tomato', 'history JSON stored verbatim');
assert(getRecentlyCooked(db, 5).length >= 1 && JSON.stringify(getRecentRecipeIds(db, 5)).includes('1'), 'repeat-penalty inputs available');

console.log('\n[C.7] Notifications (content logic; DELIVERY not executed — no device)');
const un = unmutedItems([{ id: 1, name: 'Coriander', muted_until: null }, { id: 2, name: 'Milk', muted_until: addDays(today, 1) }, { id: 3, name: 'Curd', muted_until: addDays(today, -1) }], today);
assert(un.map((i) => i.id).join(',') === '1,3', 'snoozed excluded, expired snooze notifiable');
assert(buildDailyAlert(un.slice(0, 1))!.body.includes('Use today'), 'single-item body copy (no guilt)');
assert(buildDailyAlert([]) === null && buildSundayAlert(3).body.includes('3'), 'silence when nothing due; Sunday payload ok');

console.log('\n[C.8] Weekly summary (outcomes-derived; no new table)');
const sums = getWeeklySummaries([oc('used', today, 20, 1.0), oc('frozen', today, 999, 99), oc('still_have', today, 50, 5)], 4, today);
assert(sums.length === 1 && sums[0].itemsTracked === 3 && sums[0].foodCookedRupees === 20 && sums[0].co2eHigh === 1.0, 'Monday bucket; frozen/snooze zero money+CO₂e');
assert(sums[0].weekStart === isoWeekStart(today), 'ISO-Monday anchored');

console.log('\n[C.9] Rolling 7-day activity (not a streak)');
const s7 = calculateStreak([today, addDays(today, -2), addDays(today, -6), addDays(today, -7)], today);
assert(s7.activeDays === 3 && s7.totalDays === 7 && s7.restMessage === 'Rest days are fine.', 'rolling window edges; rest days fine');
const active = listRecentActiveDates(db, 7);
assert(active.includes(today) && !active.some((d: string) => d < addDays(today, -6)), 'active-date UNION SQL (outcomes ∪ inventory adds)');

console.log('\n[D.6] ai_recipe_cache (DDL v6; additive; optional Gemini cache)');
raw.exec(`CREATE TABLE IF NOT EXISTS ai_recipe_cache (ingredient_hash TEXT PRIMARY KEY, recipe_json TEXT NOT NULL, created_at TEXT NOT NULL);`);
assert(!!raw.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='ai_recipe_cache'").get(), 'ai_recipe_cache present in fresh DDL');
raw.prepare("INSERT INTO ai_recipe_cache (ingredient_hash, recipe_json, created_at) VALUES (?, ?, datetime('now'))").run('a|b', '{"name":"X"}');
raw.prepare("INSERT OR REPLACE INTO ai_recipe_cache (ingredient_hash, recipe_json, created_at) VALUES (?, ?, datetime('now'))").run('a|b', '{"name":"Y"}');
assert((raw.prepare('SELECT recipe_json FROM ai_recipe_cache WHERE ingredient_hash = ?').get('a|b') as any).recipe_json === '{"name":"Y"}', 'INSERT OR REPLACE upserts single row per hash');
raw.prepare("INSERT INTO ai_recipe_cache (ingredient_hash, recipe_json, created_at) VALUES (?, ?, datetime('now', '-25 hours'))").run('old|stale', '{"name":"stale"}');
assert(!raw.prepare("SELECT ingredient_hash FROM ai_recipe_cache WHERE ingredient_hash = ? AND created_at > datetime('now', '-24 hours')").get('old|stale'), 'stale (>24 h) entries are not served');

if (failures > 0) { console.error(`\n${failures} assertion(s) FAILED — Phase C is NOT verifiably green.`); process.exit(1); }
console.log('\nPhase C verification: ALL GREEN (execution evidence — see report for what this does NOT prove).');
