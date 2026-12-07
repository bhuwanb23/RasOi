import { useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import type { ErrorBoundaryProps } from 'expo-router';
import { rasOiTheme } from '../theme';
import { ErrorFallback } from '../components/common/ErrorFallback';
import { migrateAndSeed } from '../lib/database/migrations';
import { registerInventoryDb, useInventoryStore } from '../stores/inventoryStore';
import { registerRecipeDb, registerInventoryRefresh } from '../stores/recipeStore';
import { registerGeminiDb } from '../lib/ai/geminiService';
import { registerImpactDb, useImpactStore } from '../stores/impactStore';
import { useRecipeStore } from '../stores/recipeStore';
import { registerNotificationDb, registerNotificationTask, refreshNotificationSchedules, cleanupMutes } from '../lib/engines/notificationScheduler';

/** E.1 — the splash IS the cold-start loading state (init takes 500–1500 ms; first-launch seed 1–3 s).
 *  It holds until initAndRegister resolves; a 10 s fail-safe hides it even if something hangs. */
void SplashScreen.preventAutoHideAsync().catch(() => { /* splash unavailable — harmless */ });

/** Single entry point: migrate/seed succeeded → hand the same db to the UI-cache stores. */
async function initAndRegister(db: Parameters<typeof migrateAndSeed>[0]): Promise<void> {
  await migrateAndSeed(db);
  registerInventoryDb(db);
  registerRecipeDb(db);
  registerGeminiDb(db);                                   // D.6 — SQLite 24 h cache for optional Gemini (no-ops safely if table missing)
  registerImpactDb(db);
  registerInventoryRefresh(() => useInventoryStore.getState().loadFromDB());   // post-cook cache refresh (no store import cycle)
  registerNotificationDb(db);                                                  // C.7 — scheduler reads the same DB
  // Warm the caches + schedule alerts (spec startup Steps 5–7). Fire-and-forget: app works regardless.
  try {
    useInventoryStore.getState().loadFromDB();
    useRecipeStore.getState().loadHistory();
    useRecipeStore.getState().calculateSuggestions();
    useImpactStore.getState().loadAllStats();
    void registerNotificationTask();
    void refreshNotificationSchedules();
    cleanupMutes();
  } catch (err) {
    console.warn('[startup] post-register warm-up failed (app continues)', err);
  }
}

/** B.14 — uncaught render/DB failure: a real screen with a working alternative, never a white screen. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ErrorFallback message="Something went wrong while loading RasOi. Your items are safe — this is a display problem, not data loss." onRetry={retry} />;
}

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (dbReady) SplashScreen.hideAsync().catch(() => { /* already hidden */ });
  }, [dbReady]);
  useEffect(() => {
    const failSafe = setTimeout(() => { SplashScreen.hideAsync().catch(() => { /* already hidden */ }); }, 10_000);
    return () => clearTimeout(failSafe);
  }, []);
  // C.7 spec: a notification tap opens Inventory (B.5), never a specific item.
  // Fires on cold start AND when the app is foregrounded by the tap (hook-driven).
  const lastResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const screen = lastResponse?.notification?.request?.content?.data?.screen;
    if (screen === 'inventory') {
      try { router.push('/(tabs)/inventory'); } catch (err) { console.warn('[notifications] tap routing failed', err); }
    }
  }, [lastResponse, router]);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
      <SQLiteProvider databaseName="rasoi.db" onInit={async (db) => { await initAndRegister(db); setDbReady(true); }} onError={(e) => { throw e; }}>
        <PaperProvider theme={rasOiTheme}>
          <StatusBar style="dark" />
          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            {/* Screens render their own Appbar — hide the stack header to avoid double headers */}
            <Stack.Screen name="recipe/suggestions" options={{ headerShown: false }} />
            <Stack.Screen name="recipe/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="scan-results" options={{ headerShown: false }} />
            <Stack.Screen name="manual-add" options={{ headerShown: false }} />
            <Stack.Screen name="settings" options={{ headerShown: false }} />
            <Stack.Screen name="weekly-summary" options={{ headerShown: false }} />
          </Stack>
        </PaperProvider>
      </SQLiteProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
