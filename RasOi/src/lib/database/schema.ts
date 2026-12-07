/**
 * A.6 spec (corrected inline) — 8 tables (6 per spec + settings + meta for migrations/audit).
 * Honesty corrections vs the supplied A.6:
 *  - co2e_per_kg is NULLABLE — inventing factors is excluded; NULL rows are excluded from tallies.
 *  - estimated_expiry is NULLABLE — unknown items carry no fabricated date.
 *  - storage_tip_multiplier IS NOT A SOURCED NUMBER — the seed carries user-supplied
 *    opt-in kitchen heuristics (storageTipMultiplier ×1.1–1.5, ticked by the user per item,
 *    disclosed in the engine method string). Never automatic, never presented as a measurement.
 *  - kg_saved → kg_counted; rupee_saved → rupee_value_est; co2e_avoided → co2e_scenario_kg
 *    (undifferentiated "savings" copy is banned; impact is reported with denominators).
 *  - weekly_summary totals carry the same neutral names.
 * v3 (6 Dec, A.7): food category CHECK extended with 'cooked' (10 cooked-dish seed items).
 * v4 (6 Dec, C.1): inventory.user_reduce_days INTEGER NOT NULL DEFAULT 0 (user's own
 *   −1/−2 day caution control — the replacement for the withdrawn seasonal multipliers).
 * v5 (6 Dec, C.4): outcomes.outcome CHECK extended with 'still_have' (reinstated by the
 *   C.3/C.4 specs — snooze IS an outcome row, zero kg/₹/CO₂e, status stays 'active');
 *   inventory.muted_until TEXT NULL (delays the next reminder for that item by +2 days).
 * C.8 note (6 Dec): weekly_summary DEMOTED to an optional cache — canonical weekly
 *   roll-up is computed from outcomes in TS (weeklySummaryGenerator.ts). Table kept
 *   to avoid a destructive DDL change; nothing reads or writes it.
 * PRAGMA user_version drives migrations (spec); meta keeps seed audit.
 */
export const USER_VERSION = 7; // v1 = 4 Dec, v2 = 6 Dec (A.6) — both dev-only; dropped by migration
// v6 (7 Dec, D.6): ai_recipe_cache TEXT PK — 24 h cache for optional Gemini generations.
// Additive only; nothing required reads or writes it (Gemini is optional, flag-gated, never auto-called).
export const DDL = `
CREATE TABLE IF NOT EXISTS food_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_tamil TEXT,
  category TEXT NOT NULL CHECK (category IN ('vegetable','fruit','staple','protein','dairy','spice','condiment','cooked')),
  unit TEXT NOT NULL,
  price_per_unit_inr REAL NOT NULL,
  shelf_life_counter_days REAL,
  shelf_life_fridge_days REAL,
  shelf_life_freezer_days REAL,
  co2e_per_kg REAL,
  co2e_category TEXT,
  co2e_note TEXT,
  storage_tip TEXT
);
CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  food_item_id INTEGER REFERENCES food_items(id),
  name TEXT NOT NULL,
  quantity_g REAL NOT NULL DEFAULT 500,   -- grams; 500 g default when not parseable (documented)
  storage_method TEXT NOT NULL DEFAULT 'fridge' CHECK (storage_method IN ('counter','fridge','freezer')),
  added_via TEXT NOT NULL DEFAULT 'manual' CHECK (added_via IN ('scan','manual','quick_add')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','used','frozen','tossed','expired')),
  added_date TEXT NOT NULL,
  estimated_expiry TEXT,
  tip_applied INTEGER NOT NULL DEFAULT 0,
  user_reduce_days INTEGER NOT NULL DEFAULT 0,  -- C.1: user's own −N days caution; 0 default
  muted_until TEXT,                            -- C.4: next reminder suppressed until this date ("still have" snooze)
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS outcomes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inventory_id INTEGER NOT NULL REFERENCES inventory(id),
  outcome TEXT NOT NULL CHECK (outcome IN ('used','frozen','tossed','partial_used','still_have')),
  outcome_date TEXT NOT NULL,
  kg_involved REAL NOT NULL DEFAULT 0,          -- grams (C.3 spec: 'stored in grams')
  kg_counted REAL NOT NULL DEFAULT 0,          -- grams; same as kg_involved for used/frozen; 0 for tossed/partial_used
  rupee_value_est REAL NOT NULL DEFAULT 0,     -- "value of food cooked (est.)" — not "saved"
  co2e_scenario_kg REAL NOT NULL DEFAULT 0,    -- kg × OWID factor; scenario, not measured
  associated_recipe_id INTEGER REFERENCES recipes(id),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_tamil TEXT,
  ingredients TEXT NOT NULL,   -- JSON [{food_item_id:int|null, name, quantity_g?, qty, required}]
  steps TEXT NOT NULL,         -- JSON array of strings
  cook_time_minutes INTEGER NOT NULL,
  is_use_it_up INTEGER NOT NULL DEFAULT 1,
  tags TEXT NOT NULL DEFAULT '[]',  -- JSON array
  source TEXT NOT NULL DEFAULT 'curated' CHECK (source IN ('curated','gemini')),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS recipe_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id INTEGER NOT NULL REFERENCES recipes(id),
  date_cooked TEXT NOT NULL,
  ingredients_used TEXT NOT NULL DEFAULT '[]',  -- JSON [{inventory_id, quantity_g}]
  user_rating INTEGER,                           -- 1–5, nullable
  was_app_suggested INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS weekly_summary (  -- C.8: DEMOTED 6 Dec — optional cache only; the outcomes table is canonical. Empty in all builds to date; not read or written by any app code path.
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week_start TEXT NOT NULL UNIQUE,   -- ISO Monday
  total_items_tracked INTEGER NOT NULL DEFAULT 0,
  items_used INTEGER NOT NULL DEFAULT 0,
  items_frozen INTEGER NOT NULL DEFAULT 0,
  items_tossed INTEGER NOT NULL DEFAULT 0,
  total_kg_counted REAL NOT NULL DEFAULT 0,
  total_value_est_inr REAL NOT NULL DEFAULT 0,
  total_co2e_scenario_kg REAL NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_recipe_cache (  -- D.6: 24 h cache for optional Gemini generations; never required to exist by app code paths
  ingredient_hash TEXT PRIMARY KEY,
  recipe_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_inventory_status ON inventory(status);
CREATE INDEX IF NOT EXISTS idx_inventory_expiry ON inventory(estimated_expiry);
CREATE INDEX IF NOT EXISTS idx_inventory_food_item ON inventory(food_item_id);
CREATE INDEX IF NOT EXISTS idx_outcomes_date ON outcomes(outcome_date);
CREATE INDEX IF NOT EXISTS idx_recipe_history_date ON recipe_history(date_cooked);
CREATE INDEX IF NOT EXISTS idx_inventory_item_date ON inventory(food_item_id, added_date);  -- E.6/E.5 dup-check (v7)

`;
