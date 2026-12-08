/**
 * C.1 — Shelf-Life Engine (Phase C). Pure TypeScript; no DB, no React, no clock
 * surprises (`today` is injectable for tests).
 *
 * Spec corrections vs the supplied C.1 text (each documented in decision-log "latest, 14"):
 *  - Input takes a structural item (`ShelfLifeBasis`) instead of `foodItemId: number`.
 *    Why: the TS seed carries no DB ids; SQLite autoincrement ids are unstable across
 *    reseeds; and a pure function must not query anything. `FoodItem` satisfies
 *    `ShelfLifeBasis` structurally, as does the QuickAddSheet DTO subset.
 *  - `storage_tip_multiplier` DOES NOT exist as a sourced number. The five multipliers
 *    (×1.5/1.4/1.2/1.3/1.1) are USER-SUPPLIED kitchen heuristics carried by the seed
 *    (`storageTipMultiplier`), applied ONLY when the user ticks "✅ Applied tip",
 *    and ALWAYS disclosed in the returned `method` string. They are not measurements.
 *  - No seasonal/climate factor exists anywhere in this engine. The withdrawn
 *    ×0.70/×0.75/×0.85/×1.00 tables are not implemented and must not be re-added.
 *    The replacement is user-controlled: `userReduceDays` (−1/−2 days).
 *  - Freezer lifetime NULL → counter lifetime used, with an explicit note
 *    ("Freezer data not available for this item") — never silently.
 *  - Fractional lifetimes are kept until date math; daysRemaining is whole days
 *    (floor) — an item due today reads 0, i.e. 🔴 "use today".
 */

export type StorageMethod = 'counter' | 'fridge' | 'freezer';
export type Urgency = 'critical' | 'warning' | 'safe' | 'frozen';

/** Structural minimum the engine needs. FoodItem and the sheet DTO both satisfy this. */
export interface ShelfLifeBasis {
  shelfLifeCounterDays?: number | null;
  shelfLifeFridgeDays?: number | null;
  shelfLifeFreezerDays?: number | null;
  storageTipMultiplier?: number | null;
}

export interface ShelfLifeInput {
  foodItem: ShelfLifeBasis;
  storageMethod: StorageMethod;
  addedDate: string;              // ISO date string
  userReduceDays?: number;        // 0 by default; user can subtract days
  tipApplied?: boolean;           // only matters when the item carries a heuristic multiplier
  allowFreezerFallback?: boolean; // false for a freeze outcome: unknown freezer data stays unknown
  today?: string;                 // ISO date; defaults to now (injectable for tests)
}

export interface ShelfLifeOutput {
  estimatedExpiryDate: string;    // ISO date (YYYY-MM-DD)
  daysRemaining: number;          // whole days from today; negative = overdue
  shelfLifeDays: number;          // the final number used (after tip + reduction)
  baseShelfLifeDays: number | null; // base before tip/reduction; null when unknown
  freezerFallback: boolean;       // true when freezer was asked but counter was used
  isEstimate: true;               // always true — type-level reminder
  method: string;                 // human-readable explanation, always disclosed
}

const DAY_MS = 86_400_000;
const parseISODate = (iso: string): Date | null => {
  const d = new Date(iso.length <= 10 ? `${iso}T00:00:00` : iso);
  return Number.isNaN(d.getTime()) ? null : d;
};
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const toISODate = (d: Date) => {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export function calculateShelfLife(input: ShelfLifeInput): ShelfLifeOutput {
  const { foodItem, storageMethod } = input;
  const userReduceDays = Math.max(0, Math.floor(input.userReduceDays ?? 0));
  const tipApplied = input.tipApplied === true;
  const added = parseISODate(input.addedDate) ?? startOfDay(new Date());
  const today = parseISODate(input.today ?? '') ?? startOfDay(new Date());

  // Step 1 — base lifetime (freezer NULL → counter fallback, flagged)
  let base: number | null;
  let freezerFallback = false;
  if (storageMethod === 'fridge') base = foodItem.shelfLifeFridgeDays ?? null;
  else if (storageMethod === 'counter') base = foodItem.shelfLifeCounterDays ?? null;
  else {
    base = foodItem.shelfLifeFreezerDays ?? null;
    if (base == null && input.allowFreezerFallback !== false) {
      base = foodItem.shelfLifeCounterDays ?? null;
      freezerFallback = base != null;
    }
  }

  // Unknown base — no fabricated date. daysRemaining is "unknown", not a number.
  if (base == null) {
    return {
      estimatedExpiryDate: '', daysRemaining: Number.NaN, shelfLifeDays: 0,
      baseShelfLifeDays: null, freezerFallback: false, isEstimate: true,
      method: 'No shelf-life data for this item — check before use.',
    };
  }

  // Step 2 — storage-tip heuristic (user-consented, disclosed; never automatic)
  const multiplier = tipApplied ? foodItem.storageTipMultiplier ?? null : null;
  const tipAppliedEffectively = multiplier != null;
  const afterTip = tipAppliedEffectively ? base * multiplier : base;

  // Step 3 — user reduction (the "monsoon mode" replacement — user's judgment)
  const final_ = Math.max(0, afterTip - userReduceDays);

  // Step 4/5 — dates and remaining days
  const expiry = new Date(added.getTime() + final_ * DAY_MS);
  const daysRemaining = Math.floor((startOfDay(expiry).getTime() - startOfDay(today).getTime()) / DAY_MS);

  // Step 6 — method string (disclose everything shown; never dress heuristics as science)
  let method = `Base shelf life: ${base} day${base === 1 ? '' : 's'} (${storageMethod}).`;
  if (freezerFallback) method += ' Freezer data not available for this item; counter estimate used.';
  if (tipAppliedEffectively) method += ` Storage tip applied (×${multiplier}).`;
  if (userReduceDays > 0) method += ` Reduced by ${userReduceDays} day${userReduceDays === 1 ? '' : 's'} (your setting).`;
  method += ' This is an estimate, not a food safety guarantee.';

  return {
    estimatedExpiryDate: toISODate(expiry),
    daysRemaining,
    shelfLifeDays: final_,
    baseShelfLifeDays: base,
    freezerFallback,
    isEstimate: true,
    method,
  };
}

/**
 * Urgency classification — single source for chips/sections.
 * null = frozen; NaN/unknown errs toward `critical` (use-now is the conservative
 * side for food safety). `warning` band = use this week (≤ 4 days).
 */
export function getUrgency(daysRemaining: number | null): Urgency {
  if (daysRemaining === null) return 'frozen';
  if (Number.isNaN(daysRemaining)) return 'critical';
  if (daysRemaining <= 0) return 'critical';
  if (daysRemaining <= 4) return 'warning';
  return 'safe';
}
