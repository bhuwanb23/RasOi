import { ScrollView, View } from 'react-native';
import { Text, Button, Divider, List } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useImpactStats } from '../../hooks/useImpactStats';
import { ImpactCounter } from '../../components/dashboard/ImpactCounter';
import { ScenarioCO2Card } from '../../components/dashboard/ScenarioCO2Card';
import { LABEL_ITEMS_USED, LABEL_VALUE_USED, LABEL_NOT_SAFETY_TOOL } from '../../lib/utils/constants';
import { palette, spacing } from '../../theme';
import { CO2E_SOURCE } from '../../lib/data/co2eFactors';

export default function ImpactScreen() {
  const router = useRouter();
  const { totals: t } = useImpactStats();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      <Text variant="headlineSmall" style={{ color: palette.onSurface }}>Your impact, honestly</Text>

      <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
        <ImpactCounter value={t ? `${t.itemsUsed + t.itemsFrozen}/${t.itemsCaptured}` : '—'} label={LABEL_ITEMS_USED} caption="denominator shown" />
        <ImpactCounter value={t ? `₹${Math.round(t.valueFoodUsedInr)}` : '—'} label={LABEL_VALUE_USED} caption="excludes rows with no verifiable data — nothing guessed" />
      </View>

      <ScenarioCO2Card kgMin={0} kgMax={t?.co2eScenarioKgMax ?? 0} />

      <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>
        {t && t.itemsCaptured > 0
          ? `${t.usedWithoutCO2eFactor > 0 ? `${t.usedWithoutCO2eFactor} used item(s) had no verified CO₂e factor and are excluded. ` : ''}Logged tossed: ${t.itemsTossed} · part-used (unresolved): ${t.itemsPartialUsed}. Frozen items count as kept, not eaten.`
          : 'Add items to the pantry, log what you cook or toss, and the numbers appear here — denominators always shown, exclusions always stated.'}
      </Text>

      <Divider />
      <List.Section>
        <List.Subheader>Method & limits</List.Subheader>
        <List.Item title="Cost basis" description="Mid-range retail estimates, Dec 2026 — not live prices; not Madurai-specific (location TBD)" left={(p) => <List.Icon {...p} icon="information" />} />
        <List.Item title="Emissions basis" description={CO2E_SOURCE} left={(p) => <List.Icon {...p} icon="earth" />} />
        <List.Item title="Safety" description={LABEL_NOT_SAFETY_TOOL} left={(p) => <List.Icon {...p} icon="shield-alert" />} />
      </List.Section>
      <Button mode="outlined" onPress={() => router.push('/settings')} icon="database">Data sources & limitations</Button>
    </ScrollView>
  );
}
