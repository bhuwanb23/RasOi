/**
 * C.8 — Weekly Summary Generator (Phase C).
 * Spec corrections vs the supplied C.8 text (decision-log "latest, 19"):
 *  - The spec's SQL aggregates over columns renamed in Phase A
 *    (rupee_saved → rupee_value_est, co2e_avoided → co2e_scenario_kg) and would parse
 *    the ISO week with `date('weekday 0','-6 days')`. Aggregation is done in TS over
 *    write-time stored values instead — single source of truth with the C.3 engine,
 *    photocopy-safe against column renames, unit-testable without a DB.
 *  - WEEKLY_SUMMARY TABLE DEMOTED: no new table is read or written here. The canonical
 *    data is `outcomes`. The table stays in the schema only as a possible future cache;
 *    it is empty in every build to date and documented as optional (schema.ts header).
 *  - foodCookedRupees / co2eHigh count USED rows only — frozen accrues ₹/CO₂e only on
 *    the later "used" log (standing project rule); tossed/partial_used count 0;
 *    still_have rows count as tracked (itemsTracked) but carry 0 of everything.
 *  - co2eLow is ALWAYS 0 (0–100% displacement scenario) — never emitted here; the
 *    zero bound is a rendering concern, enforced at display time.
 *  - weekStart = ISO Monday (date math shared with the impact store via isoWeekStart).
 *    Frozen items and snoozes are IN the denominator (itemsTracked counts every
 *    outcome row) — hiding them would understate how much was logged.
 */
import { isoWeekStart, addDays, todayISO } from '../utils/dateHelpers';
import type { OutcomeRecord } from './impactCalculator';

export interface WeekSummary {
  weekStart: string;       // ISO date, Monday
  weekEnd: string;         // ISO date, Sunday (weekStart + 6d)
  itemsTracked: number;    // ALL outcome rows this week (used+frozen+tossed+partial_used+still_have)
  used: number;            // outcome = used
  frozen: number;          // outcome = frozen
  stillHave: number;       // outcome = still_have (snooze — zero impact, counted as tracked)
  tossed: number;          // outcome = tossed
  foodCookedRupees: number;// Σ rupee_value_est over 'used' only (₹ cooked, est. — never "saved")
  co2eHigh: number;        // Σ co2e_scenario_kg over 'used' only; low bound is always 0
}

/** Last `weeksBack` calendar weeks containing at least one outcome, most recent first. */
export function getWeeklySummaries(records: OutcomeRecord[], weeksBack = 4, today: string = todayISO()): WeekSummary[] {
  const cutoff = addDays(today, -(weeksBack * 7)); // spec: weeksBack × 7 days
  const buckets = new Map<string, WeekSummary>();
  for (const r of records) {
    if (r.outcomeDate < cutoff) continue;
    const wk = isoWeekStart(r.outcomeDate);
    let b = buckets.get(wk);
    if (!b) {
      b = { weekStart: wk, weekEnd: addDays(wk, 6), itemsTracked: 0, used: 0, frozen: 0, stillHave: 0, tossed: 0, foodCookedRupees: 0, co2eHigh: 0 };
      buckets.set(wk, b);
    }
    b.itemsTracked += 1;
    if (r.outcome === 'used') { b.used += 1; b.foodCookedRupees += r.rupeeValueEst; b.co2eHigh += r.co2eScenarioKg; }
    else if (r.outcome === 'frozen') b.frozen += 1;
    else if (r.outcome === 'still_have') b.stillHave += 1;
    else if (r.outcome === 'tossed') b.tossed += 1;
    // partial_used: tracked, zero of everything (unknown portion — never guessed)
  }
  return [...buckets.values()]
    .sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    .slice(0, weeksBack);
}
