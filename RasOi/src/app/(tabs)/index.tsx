import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Button, Surface, IconButton } from 'react-native-paper';
import { useRouter, Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useInventory } from '../../hooks/useInventory';
import { useImpactStats } from '../../hooks/useImpactStats';
import { CookTonightBanner } from '../../components/recipe/CookTonightBanner';
import { LABEL_ITEMS_USED } from '../../lib/utils/constants';
import { palette, spacing, radius } from '../../theme';
import { todayISO, daysBetween } from '../../lib/utils/dateHelpers';

export default function TonightScreen() {
  const router = useRouter();
  const { items } = useInventory();
  const { totals } = useImpactStats();
  const atRisk = items.filter((i) => i.estimated_expiry && daysBetween(todayISO(), i.estimated_expiry) <= 4);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text variant="headlineSmall" style={{ color: palette.onSurface }}>Tonight, in your kitchen</Text>
          <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>{items.length} item{items.length === 1 ? '' : 's'} in pantry · {atRisk.length} use-soon</Text>
        </View>
        <IconButton icon="cog" onPress={() => router.push('/settings')} accessibilityLabel="Settings" />
      </View>

      <CookTonightBanner
        recipeName="Pick what's expiring"
        atRiskUsed={atRisk.length}
        onCook={() => router.push('/recipe/suggestions')}
      />

      {totals && (
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open this week summary" onPress={() => router.push('/weekly-summary')}>
        <Surface elevation={1} style={{ borderRadius: radius.lg, padding: spacing.md, backgroundColor: palette.surface }}>
          <Text variant="labelLarge" style={{ color: palette.onSurfaceVariant }}>This week</Text>
          <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs }}>
            <View>
              <Text variant="titleLarge" style={{ color: palette.primary, fontVariant: ['tabular-nums'] }}>{totals.itemsUsed}</Text>
              <Text variant="labelSmall" style={{ color: palette.onSurfaceVariant }}>{LABEL_ITEMS_USED} / {totals.itemsCaptured} captured</Text>
            </View>
            <View>
              <Text variant="titleLarge" style={{ color: palette.primary, fontVariant: ['tabular-nums'] }}>₹{Math.round(totals.valueFoodUsedInr)}</Text>
              <Text variant="labelSmall" style={{ color: palette.onSurfaceVariant }}>value of food cooked (est.)</Text>
            </View>
          </View>
        </Surface>
        </TouchableOpacity>
      )}

      <Button mode="contained" icon="plus" onPress={() => router.push('/manual-add')} accessibilityHint="Add an item by typing">Add what you have</Button>
      <Button mode="outlined" icon="camera" onPress={() => router.push('/(tabs)/scan')}>Scan (spike pending)</Button>
    </ScrollView>
  );
}
