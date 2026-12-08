/**
 * A.8 spec — inventory state. SQLite = source of truth; this is the in-memory cache.
 * Writes: UI action → store action → SQLite → reload cache (never optimistic-only).
 * db is registered once at startup (SQLiteProvider onInit) via registerInventoryDb.
 */
import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  getActiveInventory, addInventoryItem, updateInventoryItem as updateInventoryItemQuery,
  removeInventoryItem as removeInventoryItemQuery,
  logOutcome as logOutcomeQuery, undoOutcome as undoOutcomeQuery,
  countActiveAddedToday,
  type InventoryItemWithDays, type NewInventoryEntry, type LogOutcomeResult,
} from '../lib/database/queries';
import { useImpactStore } from './impactStore';
import { useRecipeStore } from './recipeStore';
import { refreshNotificationSchedules } from '../lib/engines/notificationScheduler';
import type { OutcomeKind } from '../types/inventory';
import { todayISO } from '../lib/utils/dateHelpers';

let dbRef: SQLiteDatabase | null = null;
export function registerInventoryDb(db: SQLiteDatabase): void { dbRef = db; }

const EXPIRING_SOON_DAYS = 7;

interface InventoryState {
  items: InventoryItemWithDays[];
  isLoading: boolean;
  expiringToday: InventoryItemWithDays[];   // overdue or due today (daysRemaining <= 0)
  expiringThisWeek: InventoryItemWithDays[]; // due within 7 days after today
  /** E.2 — id of the row just added (manual-add returns here); the pantry screen animates THAT row in. */
  lastAddedId: number | null;
  clearLastAdded: () => void;
  /** E.5 row 5 — true when an ACTIVE row of this seed item was added today. Warn only; never blocks. */
  hasActiveAddedToday: (slug: string) => boolean;
  // spec actions
  loadFromDB: () => void;
  addItem: (entry: Omit<NewInventoryEntry, 'addedVia'> & { addedVia?: NewInventoryEntry['addedVia'] }) => number | null;
  /** C.5 — quantity/storage/caution edit; expiry recomputed ONLY when a driver changes, from the ORIGINAL added_date. */
  updateItem: (id: number, updates: Partial<{ quantityG: number; storageMethod: 'counter' | 'fridge' | 'freezer'; userReduceDays: number; tipApplied: boolean }>) => boolean;
  /** C.5 — hard delete ("added by mistake"); no outcome recorded; dependent outcome rows removed in the same transaction. NEVER for used/tossed (they are not offered by the pantry UI). */
  removeItem: (id: number) => boolean;
  /** C.4 — logs an outcome, writes are idempotent; returns outcomeId/undoToken. Recomputes tallies. */
  logOutcome: (id: number, outcome: OutcomeKind, recipeSlug?: string) => LogOutcomeResult | null;
  /** C.4 — undoes an outcome (5 s window, UI-enforced); restores derivable state; recomputes tallies. */
  undoOutcome: (outcomeId: number) => boolean;
  refreshExpiring: () => void;
}

function derive(items: InventoryItemWithDays[]): { today: InventoryItemWithDays[]; week: InventoryItemWithDays[] } {
  const today = items.filter((i) => i.daysRemaining != null && i.daysRemaining <= 0);
  const week = items.filter((i) => i.daysRemaining != null && i.daysRemaining >= 1 && i.daysRemaining <= EXPIRING_SOON_DAYS);
  return { today, week };
}


/** C.5 Step 3 + C.7 — refresh caches after any inventory write. Recipe rescoring failure must not break inventory ops. */
function refreshAfterInventoryWrite(): void {
  try { useRecipeStore.getState().calculateSuggestions(); } catch (err) { console.warn('[inventory] calculateSuggestions failed after write', err); }
  // C.7 — alert set may be stale now (item added/removed/logged). Fire-and-forget; never blocks the write path.
  refreshNotificationSchedules().catch((err) => console.warn('[inventory] notification reschedule failed', err));
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: [],
  isLoading: true,
  expiringToday: [],
  expiringThisWeek: [],
  lastAddedId: null,
  clearLastAdded: () => set({ lastAddedId: null }),
  hasActiveAddedToday: (slug) => {
    if (!dbRef) return false;
    try {
      return countActiveAddedToday(dbRef, slug, todayISO()) > 0;
    } catch { return false; }
  },

  loadFromDB: () => {
    if (!dbRef) return;
    const items = getActiveInventory(dbRef);
    const { today, week } = derive(items);
    set({ items, expiringToday: today, expiringThisWeek: week, isLoading: false });
  },

  addItem: (entry) => {
    if (!dbRef) return null;
    const id = addInventoryItem(dbRef, { addedVia: 'manual', ...entry });
    if (id != null) {
      set({ lastAddedId: id });
      get().loadFromDB();
    }
    refreshAfterInventoryWrite();   // inventory changed → recipe rankings are stale
    return id;
  },

  updateItem: (id, updates) => {
    if (!dbRef) return false;
    const ok = updateInventoryItemQuery(dbRef, id, updates);
    if (ok) { get().loadFromDB(); refreshAfterInventoryWrite(); }
    return ok;
  },

  removeItem: (id) => {
    if (!dbRef) return false;
    const ok = removeInventoryItemQuery(dbRef, id);
    if (ok) { get().loadFromDB(); refreshAfterInventoryWrite(); }
    return ok;
  },

  logOutcome: (id, outcome, recipeSlug) => {
    if (!dbRef) return null;
    let recipeId: number | null = null;
    if (recipeSlug) {
      recipeId = dbRef.getFirstSync<{ id: number }>('SELECT id FROM recipes WHERE slug = ?', [recipeSlug])?.id ?? null;
    }
    try {
      const result = logOutcomeQuery(dbRef, id, outcome, recipeId); // idempotent + atomic inside (BEGIN/COMMIT)
      if (!result.alreadyLogged) {
        get().loadFromDB();
        useImpactStore.getState().loadAllStats();                     // recalc this/allTime/weeks + rolling 7-day activity
        useRecipeStore.getState().calculateSuggestions();              // outcome changes pantry matches and urgency scores
        refreshNotificationSchedules().catch((err) => console.warn('[inventory] notification reschedule failed', err));
      }
      return result;
    } catch (err) {
      // E.1 rollback path: nothing half-written (the query is one transaction); resync visible state and report.
      console.warn('[inventory] logOutcome failed', err);
      get().loadFromDB();
      return null;
    }
  },

  undoOutcome: (outcomeId) => {
    if (!dbRef) return false;
    const ok = undoOutcomeQuery(dbRef, outcomeId);
    if (ok) {
      get().loadFromDB();
      useImpactStore.getState().loadAllStats();
      useRecipeStore.getState().calculateSuggestions();
      refreshNotificationSchedules().catch((err) => console.warn('[inventory] notification reschedule failed', err));
    }
    return ok;
  },

  refreshExpiring: () => {
    const { today, week } = derive(get().items);
    set({ expiringToday: today, expiringThisWeek: week });
  },
}));
