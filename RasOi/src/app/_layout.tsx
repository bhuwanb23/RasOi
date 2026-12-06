import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import type { ErrorBoundaryProps } from 'expo-router';
import { rasOiTheme } from '../theme';
import { ErrorFallback } from '../components/common/ErrorFallback';
import { migrateAndSeed } from '../lib/database/migrations';
import { registerInventoryDb, useInventoryStore } from '../stores/inventoryStore';
import { registerRecipeDb, registerInventoryRefresh } from '../stores/recipeStore';
import { registerImpactDb } from '../stores/impactStore';

/** Single entry point: migrate/seed succeeded → hand the same db to the UI-cache stores. */
async function initAndRegister(db: Parameters<typeof migrateAndSeed>[0]): Promise<void> {
  await migrateAndSeed(db);
  registerInventoryDb(db);
  registerRecipeDb(db);
  registerImpactDb(db);
  registerInventoryRefresh(() => useInventoryStore.getState().loadFromDB());   // post-cook cache refresh (no store import cycle)
}

/** B.14 — uncaught render/DB failure: a real screen with a working alternative, never a white screen. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ErrorFallback message="Something went wrong while loading RasOi. Your items are safe — this is a display problem, not data loss." onRetry={retry} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
      <SQLiteProvider databaseName="rasoi.db" onInit={initAndRegister} onError={(e) => { throw e; }}>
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
