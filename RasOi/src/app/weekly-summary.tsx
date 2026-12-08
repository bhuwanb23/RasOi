/**
 * B.11 — Weekly Summary (P1). Your week at a glance. LIVE (C.8 + C.9):
 * impactStore.weeks[0] (current ISO week, outcome-derived) + streakResult (rolling
 * 7-day activity count — NOT a streak: there is no streak to break, no badges,
 * no loss aversion). "Rest days are fine." is non-negotiable copy.
 * CO₂e shows ~0 – high only (low bound is always 0.0 — 0% displacement).
 * Tossed is grey, never red. Empty state renders when nothing is logged yet.
 */
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Button } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { safeGoBack } from '../lib/utils/navigation';
import { palette, spacing } from '../theme';
import { EmptyState } from '../components/common/EmptyState';
import { useImpactStore } from '../stores/impactStore';
import { isoWeekStart, addDays, todayISO } from '../lib/utils/dateHelpers';
import { formatCO2e, formatRupees } from '../lib/utils/formatters';

const fmtDay = (iso: string) => new Date(iso + 'T00:00:00.000Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const MUT = '#6B6B60';
const CARD = { backgroundColor: palette.surface, borderRadius: 16, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md } as const;
const ROW_COLOR = { used: '#2E7D32', frozen: '#1D6FA5', still: '#B26A00', tossed: '#757575' } as const;

export default function WeeklySummaryScreen() {
  const router = useRouter();
  const { weekStart: requestedWeekStart } = useLocalSearchParams<{ weekStart?: string }>();
  const weeks = useImpactStore((st) => st.weeks);
  const streak = useImpactStore((st) => st.streakResult);
  useEffect(() => { useImpactStore.getState().loadAllStats(); }, []);

  const currentWeekStart = isoWeekStart(todayISO());
  const requested = Array.isArray(requestedWeekStart) ? requestedWeekStart[0] : requestedWeekStart;
  const selectedWeekStart = requested
    && /^\d{4}-\d{2}-\d{2}$/.test(requested)
    && isoWeekStart(requested) === requested
    ? requested
    : currentWeekStart;
  const week = weeks.find((w) => w.weekStart === selectedWeekStart);
  const w = week ?? null;

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => safeGoBack(router)} />
        <Appbar.Content title="Your Week" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }}>
        <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>{w ? `Week of ${fmtDay(w.weekStart)} – ${fmtDay(w.weekEnd)}` : `Week of ${fmtDay(selectedWeekStart)} – ${fmtDay(addDays(selectedWeekStart, 6))}`}</Text>

        {!w || w.itemsTracked === 0 ? (
          <EmptyState icon="🗓️" title="Nothing logged yet" body="This week is a blank page. Add items as you shop and cook — even one is a start." actionLabel="Add Items →" onAction={() => router.push('/manual-add')} />
        ) : (
          <>

        <View style={[CARD, { gap: spacing.xs }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Items tracked</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>{w.itemsTracked}</Text>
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
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~₹{formatRupees(w.foodCookedRupees)} (est.)</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>CO₂e range</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~0.0 – {formatCO2e(w.co2eHigh)} kg (est.)</Text>
          </View>
        </View>

        {/* ACTIVITY — rolling 7-day count, not a streak */}
        <View style={[CARD, { gap: spacing.xs }]}>
          <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: MUT }}>Activity</Text>
          <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>🔥 {streak?.label ?? 'Active days: – of 7'}</Text>
          <Text variant="bodyMedium" style={{ color: MUT }}>You added or logged on {streak?.activeDays ?? 0} of the last 7 days.</Text>
          <Text variant="bodyMedium" style={{ color: MUT }}>{streak?.restMessage ?? 'Rest days are fine.'}</Text>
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
