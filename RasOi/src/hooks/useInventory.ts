/** Phase A.8 — cache hook: SQLite is truth; screen reads store; writes go UI → action → SQLite → cache reload. */
import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { registerInventoryDb, useInventoryStore } from '../stores/inventoryStore';

export function useInventory() {
  const db = useSQLiteContext();
  const { items, isLoading, loadFromDB } = useInventoryStore();
  // Idempotent — _layout registers on init; re-registering keeps the hook safe in isolation.
  const refresh = useCallback(() => { registerInventoryDb(db); loadFromDB(); }, [db, loadFromDB]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  return { items, refresh, loading: isLoading };
}
