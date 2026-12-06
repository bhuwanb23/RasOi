import { ScrollView } from 'react-native';
import { Text, Divider, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useImpactStats } from '../hooks/useImpactStats';
import { ImpactCounter } from '../components/dashboard/ImpactCounter';
import { StreakIndicator } from '../components/dashboard/StreakIndicator';
import { WeeklyChart } from '../components/dashboard/WeeklyChart';
import { LABEL_ITEMS_USED, LABEL_VALUE_USED } from '../lib/utils/constants';
import { palette, spacing } from '../theme';
import { todayISO } from '../lib/utils/dateHelpers';

export default function WeeklySummaryScreen() {
  const router = useRouter();
  const { totals } = useImpactStats();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      <Text variant="headlineSmall" style={{ color: palette.onSurface }}>Week ending {todayISO()}</Text>
      <WeeklyChart perDay={[0, 0, 0, 0, 0, 0, totals?.itemsUsed ?? 0]} />
      <Divider />
      <ImpactCounter value={totals ? `${totals.itemsUsed}/${totals.itemsCaptured}` : '—'} label={LABEL_ITEMS_USED} caption="denominator = items captured this week" />
      <ImpactCounter value={totals ? `₹${Math.round(totals.valueFoodUsedInr)}` : '—'} label={LABEL_VALUE_USED} caption="excludes items without parseable quantities/prices" />
      <StreakIndicator weeks={totals && totals.itemsUsed >= 3 ? 1 : 0} />
      <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>Full weekly roll-up (toss rates, clear-out streak, trends) lands in Phase C. Celebrations are forgiving; rest weeks are allowed.</Text>
      <Button mode="outlined" onPress={() => router.back()}>Back</Button>
    </ScrollView>
  );
}
