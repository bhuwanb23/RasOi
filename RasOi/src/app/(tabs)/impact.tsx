/**
 * B.10 — Impact Dashboard. Transparent, labeled, honest. The differentiator screen.
 * SHELL DATA — replaced by impactStore in Phase C (grep "SHELL DATA").
 * Absolute label rules: "Items used N of M" · "Food cooked ~₹N (est.)" ·
 * "CO₂e range ~N–M kg (est.)" — never "saved", never a point estimate.
 * HOW WE CALCULATE is always visible, never hidden behind a toggle.
 */
import { ScrollView, View } from 'react-native';
import { Text, Appbar, List, Divider, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { spacing, palette } from '../../theme';
import { EmptyState } from '../../components/common/EmptyState';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace with impactStore in Phase C
// ═══════════════════════════════════════════════
const SHELL_IMPACT = {
  thisWeek: { itemsUsed: 4, itemsTotal: 7, foodCooked: 180, co2eMin: 0.3, co2eMax: 0.8 },
  allTime:  { itemsUsed: 12, itemsTotal: 19, foodCooked: 540, co2eMin: 1.2, co2eMax: 3.1 },
  weeks: [
    { weekOf: 'Nov 30', used: 4, frozen: 1, stillHave: 1, tossed: 1 },
    { weekOf: 'Nov 23', used: 5, frozen: 0, stillHave: 2, tossed: 1 },
  ],
};
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const MUT = '#6B6B60';
const CARD = { backgroundColor: palette.surface, borderRadius: 16, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md } as const;

export default function ImpactScreen() {
  const router = useRouter();
  const tw = SHELL_IMPACT.thisWeek;
  const at = SHELL_IMPACT.allTime;

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.Content title="Your Impact" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.sm }}>
        {at.itemsTotal === 0 && tw.itemsTotal === 0 ? (
          <EmptyState icon="🌱" title="Nothing tracked yet" body="Your impact will grow one logged item at a time. Start with tonight's cooking." actionLabel="Add Items →" onAction={() => router.push('/manual-add')} />
        ) : (
          <>
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT, paddingBottom: 0 }}>This week</List.Subheader>
        <View style={[CARD, { marginHorizontal: spacing.md, gap: spacing.xs }]}>
          <Text variant="labelLarge" style={{ color: MUT }}>Items used</Text>
          <Text style={{ fontSize: 56, lineHeight: 64, fontWeight: '700' }}>
            <Text style={{ fontSize: 56, color: '#2E7D32' }}>{tw.itemsUsed}</Text>
            <Text style={{ fontSize: 56, color: MUT }}> of {tw.itemsTotal}</Text>
          </Text>
          <Divider style={{ marginVertical: spacing.xs }} />
          <Text variant="labelLarge" style={{ color: MUT }}>Food cooked</Text>
          <Text variant="headlineMedium" style={{ color: '#1A1A1A' }}>~₹{tw.foodCooked} (est.)</Text>
          <Divider style={{ marginVertical: spacing.xs }} />
          <Text variant="labelLarge" style={{ color: MUT }}>CO₂e range</Text>
          <Text variant="headlineMedium" style={{ color: '#1A1A1A' }}>~{tw.co2eMin} – {tw.co2eMax} kg (est.)</Text>
        </View>

        <List.Subheader style={{ textTransform: 'uppercase', color: MUT, paddingBottom: 0 }}>All time</List.Subheader>
        <View style={[CARD, { marginHorizontal: spacing.md, gap: spacing.xs }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Items used</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>{at.itemsUsed} of {at.itemsTotal}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Food cooked</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~₹{at.foodCooked} (est.)</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>CO₂e range</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~{at.co2eMin}–{at.co2eMax} kg (est.)</Text>
          </View>
        </View>

        <List.Subheader style={{ textTransform: 'uppercase', color: MUT, paddingBottom: 0 }}>Weekly tally</List.Subheader>
        <View style={[CARD, { marginHorizontal: spacing.md, gap: 0, padding: 0 }]}>
          {SHELL_IMPACT.weeks.map((w, i) => (
            <View key={w.weekOf}>
              {i > 0 ? <Divider /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.md }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleSmall" style={{ color: '#1A1A1A' }}>Week of {w.weekOf}</Text>
                  <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>✅ Used: {w.used}   🧊 Frozen: {w.frozen}</Text>
                  <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>📦 Still have: {w.stillHave}</Text>
                  <Text variant="bodyMedium" style={{ color: '#616161' }}>🗑️ Tossed: {w.tossed}</Text>
                </View>
                <Button mode="text" textColor="#2E7D32" compact onPress={() => router.push('/weekly-summary')} accessibilityLabel={`Week of ${w.weekOf} details`}>→</Button>
              </View>
            </View>
          ))}
        </View>

        {/* HOW WE CALCULATE — always visible, plain language, links to Settings */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT, paddingBottom: 0 }}>How we calculate</List.Subheader>
        <View style={[CARD, { marginHorizontal: spacing.md, gap: spacing.sm }]}>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Items used counts items you logged as ✅ Used or 🧊 Frozen out of all items tracked.
          </Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Food cooked is estimated from average Indian retail price estimates (Dec 2026) × quantity logged. These are rough averages, not your actual purchase price.
          </Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            CO₂e range shows a low and high scenario based on Poore & Nemecek (2018) cradle-to-retail factors. Low = 30% of tracked food assumed wasted; High = 100%. Global averages. Not India-specific.
          </Text>
          <Button mode="text" textColor="#2E7D32" compact onPress={() => router.push('/settings')} style={{ alignSelf: 'flex-start' }}>
            Full data sources → Settings → Data Sources
          </Button>
        </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
