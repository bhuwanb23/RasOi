/**
 * C.7 — Pure notification-content helpers (no expo imports — unit-testable in plain node).
 * The expo-notifications side effects live in notificationScheduler.ts.
 * Corrections (decision-log "latest, 19"):
 *  - The schema carries NO icon column (the spec assumed f.icon) — notification titles
 *    are plain text; inventing icon glyphs per item would smuggle in noise.
 *  - Snoozed items (muted_until ≥ today) are excluded from BOTH alert types; the snooze
 *    comes from the "still have" outcome (C.4). Mutes are stored in SQLite (muted_until),
 *    NOT in a second MMKV list — one source of truth, consistent with the C.4 write.
 *  - Max 1 daily alert; body never guilts; low bound of any impact claim is always 0.
 */
export interface NotifiableItem {
  id: number;
  name: string;
  muted_until: string | null;   // ISO date; muted while ≥ today
}

export function unmutedItems<T extends NotifiableItem>(items: T[], today: string): T[] {
  return items.filter((i) => i.muted_until == null || i.muted_until < today);
}

export interface AlertContent {
  title: string;
  body: string;
  data: { screen: 'inventory'; itemId?: number };
}

/** Single item → named alert; multiple → count + up to 3 names (+N more). null when nothing is due. */
export function buildDailyAlert(unmuted: NotifiableItem[]): AlertContent | null {
  if (unmuted.length === 0) return null;
  if (unmuted.length === 1) {
    return {
      title: unmuted[0].name,
      body: 'Use today (est.) — tap to see recipes',
      data: { screen: 'inventory', itemId: unmuted[0].id },
    };
  }
  const names = unmuted.slice(0, 3).map((i) => i.name).join(', ');
  const extra = unmuted.length - 3;
  return {
    title: `${unmuted.length} items expiring soon`,
    body: extra > 0 ? `${names} +${extra} more` : names,
    data: { screen: 'inventory' },
  };
}

/** Sunday clear-out body; title is fixed per spec. */
export function buildSundayAlert(atRiskCount: number): AlertContent {
  return {
    title: '🗓️ Weekly kitchen check',
    body: `You have ${atRiskCount} item(s) to use this week. Time to cook?`,
    data: { screen: 'inventory' },
  };
}
