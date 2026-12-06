/**
 * B.11 — Weekly Summary (P1). Your week at a glance.
 * SHELL DATA — Phase C wires weekly_summary. "Active days" is a rolling 7-day
 * count, NOT a streak: there is no streak to break, no badges, no loss aversion.
 * "Rest days are fine." is non-negotiable copy. Tossed is grey, never red.
 */
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { palette, spacing } from '../theme';
import { EmptyState } from '../components/common/EmptyState';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace with weekly_summary in Phase C
// ═══════════════════════════════════════════════
const SHELL_WEEK = {
  title: 'Week of Nov 30 – Dec 6',
  tracked: 7, used: 4, frozen: 1, stillHave: 1, tossed: 1,
  foodCooked: 180, co2eMin: 0.3, co2eMax: 0.8,
  activeDays: 5,
};
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const MUT = '#6B6B60';
const CARD = { backgroundColor: palette.surface, borderRadius: 16, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md } as const;
const ROW_COLOR = { used: '#2E7D32', frozen: '#1D6FA5', still: '#B26A00', tossed: '#757575' } as const;

export default function WeeklySummaryScreen() {
  const router = useRouter();
  const w = SHELL_WEEK;

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Your Week" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }}>
        <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>{w.title}</Text>

        {w.tracked === 0 ? (
          <EmptyState icon="🗓️" title="Nothing logged yet" body="This week is a blank page. Add items as you shop and cook — even one is a start." actionLabel="Add Items →" onAction={() => router.push('/manual-add')} />
        ) : (
          <>

        <View style={[CARD, { gap: spacing.xs }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Items tracked</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>{w.tracked}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.used }}>✅ Used</Text>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.used }}>{w.used}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.frozen }}>🧊 Frozen</Text>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.frozen }}>{w.frozen}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.still }}>📦 Still have</Text>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.still }}>{w.stillHave}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.tossed }}>🗑️ Tossed</Text>
            <Text variant="bodyLarge" style={{ color: ROW_COLOR.tossed }}>{w.tossed}</Text>
          </View>
        </View>

        <View style={[CARD, { gap: spacing.xs }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Food cooked</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~₹{w.foodCooked} (est.)</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>CO₂e range</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~{w.co2eMin}–{w.co2eMax} kg (est.)</Text>
          </View>
        </View>

        {/* ACTIVITY — rolling 7-day count, not a streak */}
        <View style={[CARD, { gap: spacing.xs }]}>
          <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: MUT }}>Activity</Text>
          <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>🔥 Active days: {w.activeDays} of 7</Text>
          <Text variant="bodyMedium" style={{ color: MUT }}>You added or logged on {w.activeDays} of the last 7 days.</Text>
          <Text variant="bodyMedium" style={{ color: MUT }}>Rest days are fine.</Text>
        </View>

          </>
        )}
        <Button mode="text" textColor={MUT} compact onPress={() => router.push('/settings')} style={{ alignSelf: 'flex-start' }}>
          Estimates only · method in Settings → Data Sources
        </Button>
      </ScrollView>
    </View>
  );
}
