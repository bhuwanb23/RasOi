/**
 * A.8 spec — impact cache, rebuilt on the C.3 engine (6 Dec 2026). SQLite = truth.
 * HONEST NAMES ONLY: never "saved/avoided". Scenario CO₂e is reported as [0, high] —
 * the low bound is ALWAYS 0.0 (0% displacement = zero avoided emissions).
 * v2 (C.8/C.9, 6 Dec 2026): persisted weekly "streakDays" REMOVED — superseded by the
 * rolling 7-day activity count of the C.9 engine (not persisted anywhere; the old
 * number was stored in MMKV but never rendered by any screen — dead gamified state).
 * Weekly tallies are now C.8 WeekSummary rows (tracked incl. snoozes/frozen, ₹ & CO₂e
 * from 'used' only) — no weekly_summary table read or written.
 */
import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import { listOutcomeRecords, listRecentActiveDates } from '../lib/database/queries';
import { summarizeOutcomes, type ImpactSummary, type OutcomeRecord } from '../lib/engines/impactCalculator';
import { getWeeklySummaries, type WeekSummary } from '../lib/engines/weeklySummaryGenerator';
import { calculateStreak, type StreakResult } from '../lib/engines/streakEngine';
import { todayISO, isoWeekStart } from '../lib/utils/dateHelpers';

let dbRef: SQLiteDatabase | null = null;
export function registerImpactDb(db: SQLiteDatabase): void { dbRef = db; }

const EMPTY_SUMMARY: ImpactSummary = summarizeOutcomes([]);

interface ImpactState {
  thisWeek: ImpactSummary;
  allTime: ImpactSummary;
  weeks: WeekSummary[];        // most recent first, weeks with ≥1 outcome only, cap 4
  streakResult: StreakResult | null;  // C.9 rolling 7-day activity — NOT persisted, recomputed on every load
  loadAllStats: () => void;
}

export const useImpactStore = create<ImpactState>()((set) => ({
  thisWeek: EMPTY_SUMMARY,
  allTime: EMPTY_SUMMARY,
  weeks: [],
  streakResult: null,

  loadAllStats: () => {
    if (!dbRef) return;
    const rows = listOutcomeRecords(dbRef);
    const weekStart = isoWeekStart(todayISO());
    const inWeek = (r: OutcomeRecord) => isoWeekStart(r.outcomeDate) === weekStart;
    set({
      thisWeek: summarizeOutcomes(rows.filter(inWeek)),
      allTime: summarizeOutcomes(rows),
      weeks: getWeeklySummaries(rows, 4),
      streakResult: calculateStreak(listRecentActiveDates(dbRef, 7)),
    });
  },
}));
