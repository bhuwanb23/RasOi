import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { rasOiTheme } from '../theme';
import { migrateAndSeed } from '../lib/database/migrations';
import { registerInventoryDb } from '../stores/inventoryStore';
import { registerRecipeDb } from '../stores/recipeStore';
import { registerImpactDb } from '../stores/impactStore';

/** Single entry point: migrate/seed succeeded → hand the same db to the UI-cache stores. */
async function initAndRegister(db: Parameters<typeof migrateAndSeed>[0]): Promise<void> {
  await migrateAndSeed(db);
  registerInventoryDb(db);
  registerRecipeDb(db);
  registerImpactDb(db);
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="rasoi.db" onInit={initAndRegister} onError={(e) => { throw e; }}>
        <PaperProvider theme={rasOiTheme}>
          <StatusBar style="dark" />
          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="recipe/suggestions" options={{ title: 'Cook tonight' }} />
            <Stack.Screen name="recipe/[id]" options={{ title: 'Recipe' }} />
            <Stack.Screen name="scan-results" options={{ title: 'Confirm items' }} />
            <Stack.Screen name="manual-add" options={{ title: 'Add item' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings' }} />
            <Stack.Screen name="weekly-summary" options={{ title: 'This week' }} />
          </Stack>
        </PaperProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
