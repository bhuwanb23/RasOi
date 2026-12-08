/**
 * C.7 — native-only: a tap on RasOi's local notification opens the Pantry.
 * Kept outside src/app (non-route component) and rendered only when Platform.OS !== 'web',
 * because expo-notifications' useLastNotificationResponse calls getLastNotificationResponse
 * in a layout effect, which throws an UnavailabilityError on web.
 */
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';

export function NotificationTapRouter() {
  const router = useRouter();
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const screen = lastResponse?.notification?.request?.content?.data?.screen;
    if (screen === 'inventory') {
      try { router.push('/(tabs)/inventory'); } catch (err) { console.warn('[notifications] tap routing failed', err); }
    }
  }, [lastResponse, router]);

  return null;
}
