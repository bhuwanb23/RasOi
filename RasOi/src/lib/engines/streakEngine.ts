/**
 * C.9 — Rolling 7-day activity count (Phase C). NOT a streak.
 * Spec corrections vs the supplied C.9 text (decision-log "latest, 19"):
 *  - Supersedes the C.3/A.8 persisted "consecutive weeks with ≥1 used outcome" counter
 *    that lived in impactStore (it was stored in MMKV but never rendered anywhere —
 *    dead state removed with this change). This one is NOT persisted: computed on
 *    demand from outcome + inventory dates, just like the spec demands.
 *  - An "active day" = any calendar date with ≥1 outcome logged (any type) OR
 *    ≥1 inventory item added. Dates within the rolling window of the last 7 calendar
 *    days including today.
 *  - totalDays is ALWAYS 7. There is no loss condition, no badge, no escalation.
 */
import { todayISO } from '../utils/dateHelpers';

export interface StreakResult {
  activeDays: number;   // 0–7
  totalDays: number;    // always 7
  label: string;        // "Active days: N of 7"
  restMessage: string;  // "Rest days are fine."
}

export function calculateStreak(activeDates: string[], today: string = todayISO()): StreakResult {
  const window = new Set<string>();
  const d = new Date(today + 'T00:00:00.000Z');
  for (let i = 0; i < 7; i += 1) {
    window.add(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  const activeSet = new Set(activeDates);
  const activeDays = [...window].filter((day) => activeSet.has(day)).length;
  return { activeDays, totalDays: 7, label: `Active days: ${activeDays} of 7`, restMessage: 'Rest days are fine.' };
}
