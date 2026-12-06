/**
 * A.8 spec — impact cache. SQLite = truth. HONEST NAMES ONLY:
 * totalKgCounted / totalValueEstInr / totalCo2eScenarioKgMax — never "saved/avoided".
 * streakDays is persisted (forgiving streak); everything else recomputes from SQLite.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { SQLiteDatabase } from 'expo-sqlite';
import { mmkvZustandStorage } from '../lib/mmkv';
import { getImpactRaw } from '../lib/database/queries';
import { todayISO, addDays } from '../lib/utils/dateHelpers';
import type { WeeklySummaryRow } from '../types/history';

let dbRef: SQLiteDatabase | null = null;
export function registerImpactDb(db: SQLiteDatabase): void { dbRef = db; }

interface ImpactState {
  totalKgCounted: number;
  totalValueEstInr: number;      // "value of food cooked from stock (est.)"
  totalCo2eScenarioKgMax: number; // 0–100% displacement scenario ceiling
  totalItemsTracked: number;     // items captured
  usedPercentage: number;        // used / max(1, used+frozen+tossed) — of resolved items
  weeklyData: WeeklySummaryRow[];
  streakDays: number;            // persisted (MMKV)
  loadAllStats: () => void;
  loadWeeklyData: () => void;
  recalculateFromDB: () => void;
  updateStreak: () => void;
}

function isoWeekStart(isoDate: string): string {
  const d = new Date(isoDate + 'T00:00:00Z');
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

export const useImpactStore = create<ImpactState>()(
  persist(
    (set, get) => ({
      totalKgCounted: 0,
      totalValueEstInr: 0,
      totalCo2eScenarioKgMax: 0,
      totalItemsTracked: 0,
      usedPercentage: 0,
      weeklyData: [],
      streakDays: 0,

      loadAllStats: () => {
        if (!dbRef) return;
        const t = getImpactRaw(dbRef);
        const resolved = t.itemsUsed + t.itemsFrozen + t.itemsTossed;
        set({
          totalKgCounted: t.kgCounted,
          totalValueEstInr: t.valueFoodUsedInr,
          totalCo2eScenarioKgMax: t.co2eScenarioKgMax,
          totalItemsTracked: t.itemsCaptured,
          usedPercentage: resolved > 0 ? Math.round(((t.itemsUsed + t.itemsFrozen) / resolved) * 100) : 0,
        });
        get().loadWeeklyData();
      },

      // Last 4 ISO weeks bucketed in memory (weekly_summary table is populated by Phase C).
      loadWeeklyData: () => {
        if (!dbRef) return;
        const since = addDays(todayISO(), -28);
        const rows = dbRef.getAllSync<{ outcome_date: string; outcome: string; kg: number; value: number; co2e: number }>(
          `SELECT outcome_date, outcome, kg_counted AS kg, rupee_value_est AS value, co2e_scenario_kg AS co2e
             FROM outcomes WHERE outcome_date >= ?`,
          [since]
        );
        const buckets = new Map<string, WeeklySummaryRow>();
        for (const r of rows) {
          const wk = isoWeekStart(r.outcome_date);
          const b = buckets.get(wk) ?? { weekStart: wk, totalItemsTracked: 0, itemsUsed: 0, itemsFrozen: 0, itemsTossed: 0, totalKgCounted: 0, totalValueEstInr: 0, totalCo2eScenarioKg: 0, streakDays: 0 };
          b.totalItemsTracked += 1;
          if (r.outcome === 'used') b.itemsUsed += 1;
          else if (r.outcome === 'frozen') b.itemsFrozen += 1;
          else if (r.outcome === 'tossed') b.itemsTossed += 1;
          b.totalKgCounted += r.kg;
          b.totalValueEstInr += r.value;
          b.totalCo2eScenarioKg += r.co2e;
          buckets.set(wk, b);
        }
        set({ weeklyData: [...buckets.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart)) });
      },

      recalculateFromDB: () => get().loadAllStats(),

      // Forgiving streak: consecutive weeks with ≥1 "used" outcome. Rest weeks are allowed;
      // the current in-progress week never breaks the chain.
      updateStreak: () => {
        if (!dbRef) return;
        const rows = dbRef.getAllSync<{ d: string }>(
          "SELECT DISTINCT outcome_date AS d FROM outcomes WHERE outcome = 'used'"
        );
        const weekSet = new Set(rows.map((r) => isoWeekStart(r.d)));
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
