/**
 * B.10 — Impact Dashboard. Transparent, labeled, honest. The differentiator screen.
 * LIVE (C.3): impactStore ← SQLite outcomes via the C.3 engine. On a fresh install this
 * renders the zero state — nothing is fabricated.
 * Absolute label rules: "Items used N of M" · "Food cooked ~₹N (est.)" ·
 * "CO₂e range ~0.0 – N kg (est.)" (low bound is ALWAYS 0.0 — 0–100% displacement).
 * HOW WE CALCULATE is always visible, never hidden behind a toggle.
 */
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, List, Divider, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { spacing, palette } from '../../theme';
import { EmptyState } from '../../components/common/EmptyState';
import { useImpactStore } from '../../stores/impactStore';
import { AnimatedNumber } from '../../components/common/AnimatedNumber';
import { formatCO2e, formatRupees } from '../../lib/utils/formatters';

const MUT = '#6B6B60';
const fmtCo2e = formatCO2e;
const fmtInr = (v: number) => `₹${formatRupees(v)}`;
const CARD = { backgroundColor: palette.surface, borderRadius: 16, borderWidth: 1, borderColor: '#E2E2D8', padding: spacing.md } as const;

export default function ImpactScreen() {
  const router = useRouter();
  const tw = useImpactStore((st) => st.thisWeek);
  const at = useImpactStore((st) => st.allTime);
  const weeks = useImpactStore((st) => st.weeks);
  useEffect(() => { useImpactStore.getState().loadAllStats(); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: palette.forest }}>
        <Appbar.Content title="TRACKED, NOT PROMISED" subtitle="What your kitchen logged" titleStyle={{ color: palette.chalk, fontWeight: '700', letterSpacing: 1, fontSize: 17 }} subtitleStyle={{ color: '#C6D8CB' }} />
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
            <AnimatedNumber value={tw.itemsUsed} style={{ fontSize: 56, lineHeight: 64, fontWeight: '700', color: '#2E7D32' }} />
            <Text style={{ fontSize: 56, color: MUT }}> of {tw.itemsTotal}</Text>
          </Text>
          <Divider style={{ marginVertical: spacing.xs }} />
          <Text variant="labelLarge" style={{ color: MUT }}>Food cooked</Text>
          <Text variant="headlineMedium" style={{ color: '#1A1A1A' }}>~<AnimatedNumber value={tw.foodCookedRupees} format={fmtInr} /> (est.)</Text>
          <Divider style={{ marginVertical: spacing.xs }} />
          <Text variant="labelLarge" style={{ color: MUT }}>CO₂e range</Text>
          <Text variant="headlineMedium" style={{ color: '#1A1A1A' }}>~{fmtCo2e(tw.co2eLow)} – {fmtCo2e(tw.co2eHigh)} kg (est.)</Text>
        </View>

        <List.Subheader style={{ textTransform: 'uppercase', color: MUT, paddingBottom: 0 }}>All time</List.Subheader>
        <View style={[CARD, { marginHorizontal: spacing.md, gap: spacing.xs }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Items used</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}><AnimatedNumber value={at.itemsUsed} /> of {at.itemsTotal}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Food cooked</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~<AnimatedNumber value={at.foodCookedRupees} format={fmtInr} /> (est.)</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>CO₂e range</Text>
            <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>~{fmtCo2e(at.co2eLow)}–{fmtCo2e(at.co2eHigh)} kg (est.)</Text>
          </View>
        </View>

        <List.Subheader style={{ textTransform: 'uppercase', color: MUT, paddingBottom: 0 }}>Weekly tally</List.Subheader>
        <View style={[CARD, { marginHorizontal: spacing.md, gap: 0, padding: 0 }]}>
          {weeks.length === 0 ? (
            <Text variant="bodyMedium" style={{ color: MUT, padding: spacing.md }}>No logged outcomes yet — your weekly tally appears here after your first ✅ / 🧊 / 🗑️.</Text>
          ) : weeks.map((w, i) => (
            <View key={w.weekStart}>
              {i > 0 ? <Divider /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.md }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleSmall" style={{ color: '#1A1A1A' }}>Week of {w.weekStart}</Text>
                  <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>✅ Used: {w.used}   🧊 Frozen: {w.frozen}   📦 Still have: {w.stillHave}</Text>
                  <Text variant="bodyMedium" style={{ color: '#616161' }}>🗑️ Tossed: {w.tossed}</Text>
                </View>
                <Button mode="text" textColor="#2E7D32" compact onPress={() => router.push({ pathname: '/weekly-summary', params: { weekStart: w.weekStart } })} accessibilityLabel={`Week of ${w.weekStart} details`}>→</Button>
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
            {tw.method.foodCookedExplanation}
          </Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            CO₂e range shows a low and high scenario based on Poore & Nemecek (2018) cradle-to-retail factors. Low (0.0 kg) = you would have used the food anyway; High = it would all have been wasted. The truth is unknown. Global averages. Not India-specific.{tw.co2eIncluded >= 0 && tw.usedCount > 0 ? ` Factors cover ${tw.co2eIncluded} of ${tw.usedCount} used item(s) this week.` : ''}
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
