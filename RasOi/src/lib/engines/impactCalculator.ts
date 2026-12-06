/**
 * C.3 — Impact Calculator (Phase C). Pure TypeScript, deterministic, no DB, no clock surprises.
 * Spec corrections vs the supplied C.3 text (each documented in decision-log "latest, 16"):
 *  - "approximate Madurai averages" → approximate INDIAN RETAIL ESTIMATES (Dec 2026). Every
 *    Madurai framing is banned app-wide (location decision is open; Phases B/C decisions).
 *  - The spec's aggregation SQL (`rupee_saved`, `co2e_avoided`) cannot ship — those columns
 *    were renamed in Phase A to honest names (`rupee_value_est`, `co2e_scenario_kg`).
 *    Aggregation happens in TypeScript over stored write-time values; there is no read-time
 *    price join to drift.
 *  - `still_have` was reinstated in C.4 (schema v5): it IS an outcome row (carries no
 *    kg/₹/CO₂e; status stays 'active'; the item can be logged again). itemsTotal = ALL
 *    outcome rows (used+frozen+tossed+partial_used+still_have). `partial_used` contributes
 *    0 kg/₹/CO₂e — unknown portion.
 *  - Frozen contributes to itemsUsed (positive action) but NOT to foodCookedRupees or
 *    co2eHigh — the food hasn't been consumed yet. When a frozen item is later logged
 *    "used", that write computes its values. The pre-existing logOutcome counted frozen
 *    rupee/CO₂e too — fixed here (values were always 0 in practice; no shipped path wrote
 *    an outcome yet, so no data repair is needed).
 *  - co2eLow is ALWAYS 0.0 (the 30–100% displacement design was already withdrawn; the
 *    spec's revised 0–100% range is implemented). 0 = "you would have used this anyway";
 *    high = "it would all have been wasted". Truth unknown.
 *  - kg_involved / kg_counted are GRAMS (spec: "stored in grams"). DECIMALS preserved.
 *  - co2eIncluded: used rows that carried a verified factor are counted, so the CO₂e
 *    number can always be shown WITH its denominator (project rule).
 *  - Milk is priced per litre; grams are treated as ml at read/write time (₹/ml × ml).
 *    Approximation, disclosed — milk quantities are small in this app.
 */

export type ImpactOutcome = 'used' | 'frozen' | 'tossed' | 'partial_used' | 'still_have';

export interface OutcomeImpact {
  /** grams, verbatim from inventory.quantity_g */
  kgInvolved: number;
  /** grams counted for impact = same as kgInvolved for used/frozen; 0 otherwise */
  kgCounted: number;
  /** ₹ (est.) — used outcomes only; frozen/tossed/partial = 0 */
  rupeeValue: number;
  /** kg CO₂e — used outcomes only; frozen/tossed/partial = 0 */
  co2eValue: number;
  /** true when a CO₂e factor was actually available (not guessed, not zero-filled) */
  usedCo2eFactor: boolean;
}

export interface OutcomeRecord {
  outcome: ImpactOutcome;
  outcomeDate: string;      // ISO date
  kgInvolved: number;       // grams
  kgCounted: number;        // grams
  rupeeValueEst: number;
  co2eScenarioKg: number;
  hadCo2eFactor?: boolean;  // read-time join flag; undefined → don't count as covered
}

export interface ImpactMethod {
  itemsUsedExplanation: string;
  foodCookedExplanation: string;
  co2eExplanation: string;
  priceSource: string;
  co2eSource: string;
}

export interface ImpactSummary {
  itemsUsed: number;          // outcome IN (used, frozen)
  itemsTotal: number;         // ALL outcome rows (denominator shown, always)
  foodCookedRupees: number;   // Σ used.rupee_value_est
  co2eLow: number;            // ALWAYS 0 (0–100% displacement range)
  co2eHigh: number;           // Σ used.co2e_scenario_kg
  usedCount: number;          // outcome = 'used' (denominator for co2eIncluded)
  co2eIncluded: number;       // used rows with a verified factor
  method: ImpactMethod;
}

/** Per-outcome write (used by C.4). Caller passes whatever the inventory row + seed carry. */
export function calculateOutcomeImpact(
  outcome: ImpactOutcome,
  quantityG: number,
  pricePerUnitInr: number | null | undefined,
  co2ePerKg: number | null | undefined,
  /** Joined food_items.unit. 'piece' rows: quantityG is a COUNT — mass is never invented, CO₂e (per-kg factors) doesn't apply. */
  unit?: string | null,
): OutcomeImpact {
  if (unit === 'piece') {
    const count = Math.max(0, Math.round(quantityG));
    const consumed = outcome === 'used';
    return {
      kgInvolved: 0,   // mass unknown for piece-priced items — never guessed
      kgCounted: 0,
      rupeeValue: consumed && pricePerUnitInr != null ? count * pricePerUnitInr : 0,
      co2eValue: 0,
      usedCo2eFactor: false,
    };
  }
  const kgInKg = Math.max(0, quantityG) / 1000;
  const counts = outcome === 'used' || outcome === 'frozen';
  const consumed = outcome === 'used';
  const hasCo2e = consumed && co2ePerKg != null;
  return {
    kgInvolved: Math.max(0, quantityG),
    kgCounted: counts ? Math.max(0, quantityG) : 0,
    rupeeValue: consumed && pricePerUnitInr != null ? kgInKg * pricePerUnitInr : 0,
    co2eValue: hasCo2e ? kgInKg * (co2ePerKg as number) : 0,
    usedCo2eFactor: hasCo2e,
  };
}

const baseMethod: ImpactMethod = {
  itemsUsedExplanation:
    'Items you logged as ✅ Used or 🧊 Frozen, out of all items with a logged outcome.',
  foodCookedExplanation:
    'Estimated from approximate Indian retail estimates (Dec 2026) × quantity logged as used. These are rough averages, not your actual purchase price. This is the value of food you cooked, not a proven saving.',
  co2eExplanation:
    'CO₂e range shows what emissions might have been avoided if this food would have otherwise gone to waste. The low end (0.0 kg) assumes you would have used the food anyway. The high end assumes it would have been entirely wasted. The truth is unknown. Emission factors from Poore & Nemecek (2018) via Our World in Data — global averages, cradle-to-retail, not India-specific.',
  priceSource:
    'Approximate Indian retail estimates (Dec 2026) — not live prices; not location-specific (location decision open).',
  co2eSource:
    'Poore & Nemecek (2018), Science 360(6392):987–992, via Our World in Data (CC BY). Global averages, cradle-to-retail, not India-specific; items with no verified factor contribute 0 and are excluded from the tally count.',
};

export function summarizeOutcomes(outcomes: OutcomeRecord[]): ImpactSummary {
  let itemsUsed = 0, used = 0, foodCookedRupees = 0, co2eHigh = 0, co2eIncluded = 0;
  for (const o of outcomes) {
    if (o.outcome === 'used' || o.outcome === 'frozen') itemsUsed += 1;
    if (o.outcome !== 'used') continue;
    used += 1;
    foodCookedRupees += o.rupeeValueEst;
    co2eHigh += o.co2eScenarioKg;
    if (o.hadCo2eFactor) co2eIncluded += 1;
  }
  const co2eExplanation =
    co2eIncluded < used
      ? `${baseMethod.co2eExplanation} Factors cover ${co2eIncluded} of ${used} used item(s); items with no verified factor contribute 0.`
      : baseMethod.co2eExplanation;

  return {
    itemsUsed,
    itemsTotal: outcomes.length,
    foodCookedRupees,
    co2eLow: 0,
    co2eHigh,
    usedCount: used,
    co2eIncluded,
    method: { ...baseMethod, co2eExplanation },
  };
}
