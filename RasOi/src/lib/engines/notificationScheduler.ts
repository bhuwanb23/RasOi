/**
 * C.7 — Local notifications (Phase C). No server, no cloud push, no credentials.
 * Spec corrections vs the supplied C.7 text (decision-log "latest, 19"):
 *  - Mutes live in SQLite (inventory.muted_until, C.4) — NOT a second MMKV mutedItems
 *    list; one source of truth. cleanupMutes() is a no-op by construction: expiry is a
 *    date comparison at read time, nothing accumulates in MMKV.
 *  - "The spec assumed f.icon exists — the schema carries no icon column. Titles are
 *    plain text (see notificationContent.ts).
 *  - refreshNotificationSchedules() replaces the spec's separate daily/Sunday cancels:
 *    cancelAllScheduledNotificationsAsync() wipes BOTH alerts, so re-adding must be
 *    atomic or the Sunday clear-out silently vanishes after every inventory change.
 *    Spec intent (max 1 daily; Sunday only when enabled + items due) is preserved.
 *  - Sunday clear-out ALSO excludes snoozed items (consistency with the daily path;
 *    the spec filtered only the daily one — flagged in decision log).
 *  - notificationScheduler reads appStore (enabled / sundayClearOut / dailyAlertTime)
 *    and SQLite (getExpiringSoon) — both injectable-free, so this module CANNOT be
 *    imported by the node test harness; the pure payload logic lives in
 *    notificationContent.ts and is what gets executed in tests.
 *  - Permission: asked lazily on first schedule; denied → no notifications, app fully
 *    works (spec rule). Background task registration is best-effort only — Android OEM
 *    battery optimizations make it unreliable (spec's own note); the foreground path
 *    (app open / inventory change / settings change) is the reliable one.
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getExpiringSoon } from '../database/queries';
import { useAppStore } from '../../stores/appStore';
import { todayISO } from '../utils/dateHelpers';
import { unmutedItems, buildDailyAlert, buildSundayAlert } from './notificationContent';

const DAILY_TASK = 'RASOI_DAILY_CHECK';

let dbRef: SQLiteDatabase | null = null;
export function registerNotificationDb(db: SQLiteDatabase): void { dbRef = db; }

const parseAlertTime = (t: string): { hours: number; minutes: number } => {
  const [hRaw, mRaw] = t.split(':');
  const hours = Math.max(0, Math.min(23, Number.parseInt(hRaw ?? '8', 10) || 8));
  const minutes = Math.max(0, Math.min(59, Number.parseInt(mRaw ?? '0', 10) || 0));
  return { hours, minutes };
};

const atRiskWithin = (maxDays: number) =>
  dbRef ? unmutedItems(getExpiringSoon(dbRef, maxDays), todayISO()) : [];

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false; // web has no local notifications — silent by design
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch (err) {
    console.warn('[notifications] permission check failed', err);
    return false;
  }
}

/** Registers the background check (best effort). Define the task once at module scope. */
TaskManager.defineTask(DAILY_TASK, async () => {
  try {
    const unmuted = atRiskWithin(1);
    if (unmuted.length === 0) return BackgroundFetch.BackgroundFetchResult.NoData;
    const content = buildDailyAlert(unmuted);
    if (!content) return BackgroundFetch.BackgroundFetchResult.NoData;
    await Notifications.scheduleNotificationAsync({ content: { title: content.title, body: content.body, data: content.data }, trigger: null });
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (err) {
    console.warn('[notifications] background task failed', err);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerNotificationTask(): Promise<boolean> {
  if (Platform.OS === 'web') return false; // no background fetch / notifications on web
  try {
    const status = await BackgroundFetch.getStatusAsync();
    if (status === BackgroundFetch.BackgroundFetchStatus.Denied) return false;
    await BackgroundFetch.registerTaskAsync(DAILY_TASK, {
      minimumInterval: 60 * 60 * 12,   // 12 h — matches platform limits; foreground path covers the rest
      stopOnTerminate: false,
      startOnBoot: true,
    });
    return true;
  } catch (err) {
    console.warn('[notifications] background task could not be registered', err);
    return false;
  }
}

/** Cancel-then-reschedule BOTH alert types atomically (spec: max 1 notification per day). */
export async function refreshNotificationSchedules(): Promise<void> {
  if (Platform.OS === 'web') return; // expo-notifications scheduling APIs are native-only
  try { await Notifications.cancelAllScheduledNotificationsAsync(); } catch (err) { console.warn('[notifications] cancel failed', err); }
  try {
    const { notificationsEnabled, sundayClearOut, dailyAlertTime } = useAppStore.getState();
    if (!notificationsEnabled) return;                      // master switch off → silence, app fine
    if (!(await ensurePermission())) return;                // denied → no alerts, app fine
    const { hours, minutes } = parseAlertTime(dailyAlertTime);

    const daily = buildDailyAlert(atRiskWithin(1));
    if (daily) {
      await Notifications.scheduleNotificationAsync({
        content: { title: daily.title, body: daily.body, data: daily.data },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hours, minute: minutes },
      });
    }
    if (sundayClearOut) {
      const week = atRiskWithin(4);
      if (week.length > 0) {
        const sunday = buildSundayAlert(week.length);
        await Notifications.scheduleNotificationAsync({
          content: { title: sunday.title, body: sunday.body, data: sunday.data },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 1, hour: 10, minute: 0 },   // weekday 1 = Sunday (expo)
        });
      }
    }
  } catch (err) {
    console.warn('[notifications] reschedule failed', err);
  }
}

/** Spec-exported names — now thin, correct aliases to the atomic reschedule. */
export const scheduleNextDailyAlert = (): Promise<void> => refreshNotificationSchedules();
export const scheduleSundayClearOut = (): Promise<void> => refreshNotificationSchedules();

/** Mock-proof no-op by construction: snooze expiry is a date comparison at read time (SQLite). */
export function cleanupMutes(): void { /* intentionally empty — nothing accumulates (C.4 muted_until) */ }
