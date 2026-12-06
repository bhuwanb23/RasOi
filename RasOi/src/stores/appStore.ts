/**
 * A.8 spec — app-level global state, persisted via MMKV.
 * REMOVED from the spec (with reasons — do not re-add silently):
 *  - currentSeason: existed only to drive invented summer/monsoon shelf-life multipliers.
 *    Seasonal/climate adjustment remains excluded (no sourced data); the C.1 replacement is
 *    userReduceDays (user's own −1/−2 day caution) + per-item opt-in tip heuristics.
 *  - hasSeeded: a second source of truth. Seeding is transactional via SQLite user_version
 *    in <SQLiteProvider onInit>; the DB gate wins (no flag can disagree with it).
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvZustandStorage } from '../lib/mmkv';
import type { StorageClass } from '../types/food';

interface AppState {
  hasOnboarded: boolean;
  notificationsEnabled: boolean;
  dailyAlertTime: string;    // "08:00" — when the daily at-risk check fires (Phase C wires scheduling)
  sundayClearOut: boolean;
  defaultStorage: StorageClass; // drives the QuickAddSheet default (B.12)
  defaultReduceDays: 0 | 1 | 2; // C.1: global default "shorter shelf life" — user's caution, never automatic science
  theme: 'light';            // reserved for future dark mode per spec
  setOnboarded: () => void;
  setNotificationsEnabled: (v: boolean) => void;
  setDailyAlertTime: (t: string) => void;
  setSundayClearOut: (v: boolean) => void;
  setDefaultStorage: (v: StorageClass) => void;
  setDefaultReduceDays: (v: 0 | 1 | 2) => void;
}
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasOnboarded: false,
      notificationsEnabled: true,
      dailyAlertTime: '08:00',
      sundayClearOut: true,
      defaultStorage: 'fridge',
      defaultReduceDays: 0,
      theme: 'light',
      setOnboarded: () => set({ hasOnboarded: true }),
      setNotificationsEnabled: (v) => set({ notificationsEnabled: v }),
      setDailyAlertTime: (t) => set({ dailyAlertTime: t }),
      setSundayClearOut: (v) => set({ sundayClearOut: v }),
      setDefaultStorage: (v) => set({ defaultStorage: v }),
      setDefaultReduceDays: (v) => set({ defaultReduceDays: v }),
    }),
    { name: 'app-store', storage: createJSONStorage(() => mmkvZustandStorage) }
  )
);
