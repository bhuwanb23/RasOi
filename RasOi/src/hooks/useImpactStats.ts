/** Phase A.8 — Impact screen reads SQLite directly (truth) and keeps impactStore in sync for anything else that reads it. */
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { getImpactRaw, type ImpactRaw } from '../lib/database/queries';
import { registerImpactDb, useImpactStore } from '../stores/impactStore';

export function useImpactStats(periodDays = 7) {
  const db = useSQLiteContext();
  const [totals, setTotals] = useState<ImpactRaw | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(() => {
    registerImpactDb(db);
    setTotals(getImpactRaw(db, periodDays));       // screen data (unchanged shape)
    useImpactStore.getState().loadAllStats();       // store cache (honest names) — period-agnostic totals
    setLoading(false);
  }, [db, periodDays]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  return { totals, refresh, loading };
}
