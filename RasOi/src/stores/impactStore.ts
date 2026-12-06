/**
 * A.8 spec — impact cache, rebuilt on the C.3 engine (6 Dec 2026). SQLite = truth.
 * HONEST NAMES ONLY: never "saved/avoided". Scenario CO₂e is reported as [0, high] —
 * the low bound is ALWAYS 0.0 (0% displacement = zero avoided emissions).
 * streakDays is persisted (forgiving); everything else recomputes from SQLite on demand.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { SQLiteDatabase } from 'expo-sqlite';
import { mmkvZustandStorage } from '../lib/mmkv';
import { listOutcomeRecords } from '../lib/database/queries';
import { summarizeOutcomes, type ImpactSummary, type OutcomeRecord } from '../lib/engines/impactCalculator';
import { todayISO, addDays } from '../lib/utils/dateHelpers';

let dbRef: SQLiteDatabase | null = null;
export function registerImpactDb(db: SQLiteDatabase): void { dbRef = db; }

export interface WeekTally {
  weekOf: string;    // ISO Monday of the week
  used: number;      // used + frozen (positive actions)
  frozen: number;
  tossed: number;
}

const EMPTY_SUMMARY: ImpactSummary = summarizeOutcomes([]);

function isoWeekStart(isoDate: string): string {
  const d = new Date(isoDate + 'T00:00:00Z');
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

interface ImpactState {
  thisWeek: ImpactSummary;
  allTime: ImpactSummary;
  weeks: WeekTally[];        // most recent first, weeks with ≥1 outcome only, cap 4
  streakDays: number;        // persisted (MMKV), forgiving
  loadAllStats: () => void;
  updateStreak: () => void;
}

export const useImpactStore = create<ImpactState>()(
  persist(
    (set, get) => ({
      thisWeek: EMPTY_SUMMARY,
      allTime: EMPTY_SUMMARY,
      weeks: [],
      streakDays: 0,

      loadAllStats: () => {
        if (!dbRef) return;
        const rows = listOutcomeRecords(dbRef);
        const weekStart = isoWeekStart(todayISO());
        const inWeek = (r: OutcomeRecord) => isoWeekStart(r.outcomeDate) === weekStart;
        const thisWeek = summarizeOutcomes(rows.filter(inWeek));
        const allTime = summarizeOutcomes(rows);

        // Weekly tally: last 4 ISO weeks that contain ≥1 outcome, most recent first.
        const buckets = new Map<string, WeekTally>();
        for (const r of rows) {
          const wk = isoWeekStart(r.outcomeDate);
          const b = buckets.get(wk) ?? { weekOf: wk, used: 0, frozen: 0, tossed: 0 };
          if (r.outcome === 'used') { b.used += 1; }
          else if (r.outcome === 'frozen') { b.used += 1; b.frozen += 1; }
          else if (r.outcome === 'tossed') { b.tossed += 1; }
          buckets.set(wk, b);
        }
        const weeks = [...buckets.values()]
          .sort((a, b) => b.weekOf.localeCompare(a.weekOf))
          .slice(0, 4);
        set({ thisWeek, allTime, weeks });
        get().updateStreak();
      },

      // Forgiving streak: consecutive weeks with ≥1 "used" outcome. Rest weeks are allowed;
      // the current in-progress week never breaks the chain.
      updateStreak: () => {
        if (!dbRef) return;
        const rows = listOutcomeRecords(dbRef).filter((r) => r.outcome === 'used');
        const weekSet = new Set(rows.map((r) => isoWeekStart(r.outcomeDate)));
        let streak = 0;
        let cursor = isoWeekStart(todayISO());
        if (!weekSet.has(cursor)) cursor = isoWeekStart(addDays(cursor, -7)); // current week pending — don't break streak
        for (;;) {
          if (weekSet.has(cursor)) { streak += 1; cursor = isoWeekStart(addDays(cursor, -7)); }
          else break;
        }
        set({ streakDays: streak });
      },
    }),
    { name: 'impact-store', storage: createJSONStorage(() => mmkvZustandStorage), partialize: (s) => ({ streakDays: s.streakDays }) }
  )
);
