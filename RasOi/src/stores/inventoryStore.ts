/**
 * A.8 spec — inventory state. SQLite = source of truth; this is the in-memory cache.
 * Writes: UI action → store action → SQLite → reload cache (never optimistic-only).
 * db is registered once at startup (SQLiteProvider onInit) via registerInventoryDb.
 */
import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  listInventory, addInventoryItem, logOutcome as logOutcomeQuery, undoOutcome as undoOutcomeQuery,
  type InventoryRow, type NewInventoryEntry, type LogOutcomeResult,
} from '../lib/database/queries';
import { useImpactStore } from './impactStore';
import type { OutcomeKind } from '../types/inventory';
import { todayISO, addDays } from '../lib/utils/dateHelpers';

let dbRef: SQLiteDatabase | null = null;
export function registerInventoryDb(db: SQLiteDatabase): void { dbRef = db; }

const EXPIRING_SOON_DAYS = 7;

interface InventoryState {
  items: InventoryRow[];
  isLoading: boolean;
  expiringToday: InventoryRow[];
  expiringThisWeek: InventoryRow[];
  // spec actions
  loadFromDB: () => void;
  addItem: (entry: Omit<NewInventoryEntry, 'addedVia'> & { addedVia?: NewInventoryEntry['addedVia'] }) => number | null;
  updateItem: (id: number, fields: Partial<Pick<InventoryRow, 'quantity_g' | 'storage_method' | 'estimated_expiry'>>) => void;
  removeItem: (id: number) => void;
  /** C.4 — logs an outcome, writes are idempotent; returns outcomeId/undoToken. Recomputes tallies. */
  logOutcome: (id: number, outcome: OutcomeKind, recipeSlug?: string) => LogOutcomeResult | null;
  /** C.4 — undoes an outcome (5 s window, UI-enforced); restores derivable state; recomputes tallies. */
  undoOutcome: (outcomeId: number) => boolean;
  refreshExpiring: () => void;
}

function derive(items: InventoryRow[]): { today: InventoryRow[]; week: InventoryRow[] } {
  const todayEnd = todayISO();
  const weekEnd = addDays(todayISO(), EXPIRING_SOON_DAYS);
  const today = items.filter((i) => i.estimated_expiry != null && i.estimated_expiry <= todayEnd);
  const week = items.filter((i) => i.estimated_expiry != null && i.estimated_expiry > todayEnd && i.estimated_expiry <= weekEnd);
  return { today, week };
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: [],
  isLoading: true,
  expiringToday: [],
  expiringThisWeek: [],

  loadFromDB: () => {
    if (!dbRef) return;
    const items = listInventory(dbRef);
    const { today, week } = derive(items);
    set({ items, expiringToday: today, expiringThisWeek: week, isLoading: false });
  },

  addItem: (entry) => {
    if (!dbRef) return null;
    const id = addInventoryItem(dbRef, { addedVia: 'manual', ...entry });
    get().loadFromDB();
    return id;
  },

  updateItem: (id, fields) => {
    if (!dbRef) return;
    const allowed: Record<string, string> = { quantity_g: 'quantity_g', storage_method: 'storage_method', estimated_expiry: 'estimated_expiry' };
    const sets: string[] = [];
    const values: Array<string | number | null> = [];
    for (const [k, col] of Object.entries(allowed)) {
      if (k in fields) { sets.push(`${col} = ?`); values.push((fields as Record<string, string | number | null>)[k]); }
    }
    if (sets.length === 0) return;
    sets.push('updated_at = ?');
    values.push(new Date().toISOString(), id);
    dbRef.runSync(`UPDATE inventory SET ${sets.join(', ')} WHERE id = ?`, values);
    get().loadFromDB();
  },

  removeItem: (id) => {
    if (!dbRef) return;
    // Hard delete only for "added by mistake" — outcomes are removed in the same transaction.
    dbRef.execSync('BEGIN');
    try {
      dbRef.runSync('DELETE FROM outcomes WHERE inventory_id = ?', [id]);
      dbRef.runSync('DELETE FROM inventory WHERE id = ?', [id]);
      dbRef.execSync('COMMIT');
    } catch (err) {
      dbRef.execSync('ROLLBACK');
      throw err;
    }
    get().loadFromDB();
  },

  logOutcome: (id, outcome, recipeSlug) => {
    if (!dbRef) return null;
    let recipeId: number | null = null;
    if (recipeSlug) {
      recipeId = dbRef.getFirstSync<{ id: number }>('SELECT id FROM recipes WHERE slug = ?', [recipeSlug])?.id ?? null;
    }
    const result = logOutcomeQuery(dbRef, id, outcome, recipeId);   // idempotent inside
    if (!result.alreadyLogged) {
      get().loadFromDB();
      useImpactStore.getState().loadAllStats();                     // recalc all stickiness: week/allTime/weeks/streak
    }
    return result;
  },

  undoOutcome: (outcomeId) => {
    if (!dbRef) return false;
    const ok = undoOutcomeQuery(dbRef, outcomeId);
    if (ok) {
      get().loadFromDB();
      useImpactStore.getState().loadAllStats();
    }
    return ok;
  },

  refreshExpiring: () => {
    const { today, week } = derive(get().items);
    set({ expiringToday: today, expiringThisWeek: week });
  },
}));
