/**
 * B.2 — Home / "Tonight" (Kitchen Ledger world, 7 Dec 2026).
 * LIVE: Use-Soon queue, cookTonightRecipe (C.2), thisWeek (C.3/C.8).
 * Every number is an exact count or a labelled estimate — never "saved".
 */
import { useCallback } from 'react';
import { ScrollView, View, Pressable, useWindowDimensions } from 'react-native';
import { Text, IconButton, Button } from 'react-native-paper';
import { useFocusEffect, useRouter } from 'expo-router';
import { useRecipeStore } from '../../stores/recipeStore';
import { useImpactStore } from '../../stores/impactStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { palette, spacing, radius } from '../../theme';
import { Skeleton, SkeletonRow } from '../../components/common/Skeleton';
import { foodIcon } from '../../lib/utils/foodIcons';
import { formatCO2e, formatRupees } from '../../lib/utils/formatters';

const dayTone = (days: number | null) =>
  days === null ? palette.muted : days <= 0 ? palette.urgencyCritical : days <= 2 ? palette.urgencyWarning : palette.urgencySafe;

function LedgerCell({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <View style={{ flex: 1, paddingHorizontal: spacing.xs, minWidth: 0 }}>
      <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '700', letterSpacing: -0.4, fontVariant: ['tabular-nums'] }} numberOfLines={2}>{value}</Text>
      <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600', marginTop: 3 }} numberOfLines={2}>{label}</Text>
      {note ? <Text style={{ color: palette.muted, fontSize: 10, marginTop: 1 }}>{note}</Text> : null}
    </View>
  );
}

function Masthead({ onSettings }: { onSettings: () => void }) {
  return (
    <View style={{ backgroundColor: palette.forest, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Text style={{ color: palette.turmeric, fontSize: 11, fontWeight: '700', letterSpacing: 1.4 }}>TONIGHT · YOUR KITCHEN</Text>
          <Text style={{ color: palette.chalk, fontSize: 30, fontWeight: '700', marginTop: 8, letterSpacing: -0.4 }}>Cook what expires first.</Text>
          <Text style={{ color: '#C6D8CB', fontSize: 14, marginTop: 6, lineHeight: 20 }}>One decision, made with what you already have.</Text>
        </View>
        <IconButton icon="cog-outline" iconColor={palette.chalk} size={22} onPress={onSettings} accessibilityLabel="Settings" style={{ margin: -8 }} />
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 600;
  const cookTonight = useRecipeStore((st) => st.cookTonightRecipe);
  const thisWeek = useImpactStore((st) => st.thisWeek);
  const items = useInventoryStore((st) => st.items);
  const isLoading = useInventoryStore((st) => st.isLoading);

  useFocusEffect(useCallback(() => {
    useInventoryStore.getState().loadFromDB();
    useRecipeStore.getState().calculateSuggestions();
    useImpactStore.getState().loadAllStats();
  }, []));

  const due = items.filter((i) => i.daysRemaining !== null && i.daysRemaining <= 6);
  const useSoon = due.slice(0, 5);
  const extraSoon = due.length - useSoon.length;

  const body = (
    <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg }}>
      {/* Use-first rail — an urgency strip, not a card */}
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: spacing.sm }}>
          <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '700', letterSpacing: 1.1 }}>USE FIRST</Text>
          {due.length > 0 ? <Text style={{ color: palette.muted, fontSize: 12 }}>{due.length} item{due.length === 1 ? '' : 's'} in the window</Text> : null}
        </View>
        {useSoon.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg }}>
            {useSoon.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push('/(tabs)/inventory')}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.daysRemaining} days left (estimated)`}
                style={{ width: 128, minHeight: 108, backgroundColor: palette.surface, borderRadius: radius.lg, padding: spacing.md,
                  shadowColor: '#0A2A18', shadowOpacity: 0.10, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
                  borderWidth: 1, borderColor: palette.rule }}
              >
                <Text style={{ fontSize: 26 }}>{foodIcon(item.food_item_slug)}</Text>
                <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '600', marginTop: spacing.sm }} numberOfLines={1}>{item.name}</Text>
                <Text style={{ color: dayTone(item.daysRemaining), fontSize: 12, fontWeight: '700', marginTop: 4 }}>
                  {item.daysRemaining !== null && item.daysRemaining <= 0 ? 'USE TODAY (est.)' : `~${item.daysRemaining}d left (est.)`}
                </Text>
              </Pressable>
            ))}
            {extraSoon > 0 ? (
              <Pressable onPress={() => router.push('/(tabs)/inventory')} style={{ width: 96, justifyContent: 'center', alignItems: 'center' }} accessibilityRole="button">
                <Text style={{ color: palette.muted, fontSize: 13, fontWeight: '600' }}>+{extraSoon} more →</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        ) : (
          <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', justifyContent: 'space-between', gap: spacing.sm, minHeight: 56 }}>
            <Text style={{ color: palette.muted, fontSize: 14, flex: wide ? 1 : undefined }}>Nothing is close to expiry. Add groceries when you bring them home.</Text>
            <Button mode="text" textColor={palette.primary} compact onPress={() => router.push('/manual-add')} style={{ marginLeft: wide ? 0 : -12 }}>Add items →</Button>
          </View>
        )}
      </View>

      <View style={{ flexDirection: wide ? 'row' : 'column', gap: spacing.lg, alignItems: wide ? 'flex-start' : 'stretch' }}>
        {/* Cook ticket — the primary object */}
        <View style={{ flex: wide ? 1.2 : undefined, backgroundColor: palette.forestSoft, borderRadius: 20, overflow: 'hidden',
          shadowColor: '#0A2A18', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } }}>
          <View style={{ height: 5, backgroundColor: palette.turmeric }} />
          <View style={{ padding: spacing.lg, gap: spacing.sm }}>
            <Text style={{ color: palette.turmeric, fontSize: 11, fontWeight: '700', letterSpacing: 1.3 }}>TONIGHT&apos;S PICK</Text>
            {cookTonight ? (
              <>
                <Text style={{ color: palette.chalk, fontSize: 25, fontWeight: '700', lineHeight: 31 }}>{cookTonight.recipeName}</Text>
                <Text style={{ color: '#D6E5D9', fontSize: 13, lineHeight: 19 }}>
                  {cookTonight.scoreExplanation}{cookTonight.score > 0 ? '' : ' · nothing urgent to use, shown anyway'}
                </Text>
                {cookTonight.atRiskIngredientsUsed.length > 0 ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: 2 }}>
                    {cookTonight.atRiskIngredientsUsed.map((ing) => (
                      <View key={ing.name} style={{ backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                        <Text style={{ color: palette.chalk, fontSize: 11, fontWeight: '600' }}>
                          ● {ing.name} · {ing.daysLeft <= 0 ? 'today' : `~${ing.daysLeft}d`} (est.)
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                <Text style={{ color: '#BFD4C3', fontSize: 12, marginTop: spacing.xs }}>{cookTonight.cookTimeMinutes} min · {cookTonight.atRiskIngredientsUsed.length} at-risk item{cookTonight.atRiskIngredientsUsed.length === 1 ? '' : 's'}</Text>
                <Button mode="contained" onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: cookTonight.slug, suggested: '1' } })}
                  style={{ backgroundColor: palette.turmeric, marginTop: spacing.sm, borderRadius: 12 }}
                  contentStyle={{ height: 52 }} labelStyle={{ color: palette.ink, fontWeight: '700', fontSize: 15 }}>COOK THIS →</Button>
                <Button mode="text" textColor="#D6E5D9" compact onPress={() => router.push('/recipe/suggestions')}>See all recipes →</Button>
              </>
            ) : (
              <>
                <Text style={{ color: palette.chalk, fontSize: 21, fontWeight: '600' }}>Nothing to match yet</Text>
                <Text style={{ color: '#D6E5D9', fontSize: 14, lineHeight: 20 }}>Add what&apos;s in your kitchen and RasOi will suggest what to cook first.</Text>
                <Button mode="contained" onPress={() => router.push('/manual-add')}
                  style={{ backgroundColor: palette.turmeric, marginTop: spacing.sm, borderRadius: 12, alignSelf: 'flex-start' }}
                  contentStyle={{ height: 48 }} labelStyle={{ color: palette.ink, fontWeight: '700' }}>Add your first items →</Button>
              </>
            )}
          </View>
        </View>

        {/* Ledger strip — exact counts and labelled estimates */}
        <View style={{ flex: wide ? 1 : undefined, backgroundColor: palette.surface, borderRadius: 18, padding: spacing.md,
          borderWidth: 1, borderColor: palette.rule }}>
          <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '700', letterSpacing: 1.1, marginBottom: spacing.sm }}>THIS WEEK · THE LEDGER</Text>
          <Pressable onPress={() => router.push('/(tabs)/impact')} accessibilityRole="button" accessibilityLabel="Open impact details">
            <View style={{ flexDirection: 'row' }}>
              <LedgerCell value={`${thisWeek.itemsUsed} of ${thisWeek.itemsTotal}`} label="Items used" />
              <View style={{ width: 1, backgroundColor: palette.rule }} />
              <LedgerCell value={`~₹${formatRupees(thisWeek.foodCookedRupees)}`} label="Food cooked" note="(est.)" />
              <View style={{ width: 1, backgroundColor: palette.rule }} />
              <LedgerCell value={`~${formatCO2e(thisWeek.co2eLow)}–${formatCO2e(thisWeek.co2eHigh)}`} label="CO₂e scenario" note="kg (est.)" />
            </View>
          </Pressable>
          <Pressable onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel="How we calculate">
            <Text style={{ color: palette.muted, fontSize: 12, fontWeight: '600', marginTop: spacing.sm }}>How we calculate →</Text>
          </Pressable>
        </View>
      </View>

      <Text style={{ color: palette.muted, fontSize: 11, lineHeight: 16 }}>Estimates, not measurements. When in doubt, discard — FSSAI use-by dates win.</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <Masthead onSettings={() => router.push('/settings')} />
      {isLoading ? (
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <Skeleton width="40%" height={12} />
          <View style={{ backgroundColor: palette.surface, borderRadius: 16, padding: spacing.sm }}>{[0, 1, 2].map((i) => <SkeletonRow key={i} />)}</View>
          <Skeleton width="30%" height={12} />
          <View style={{ backgroundColor: palette.forestSoft, borderRadius: 16, padding: spacing.lg, gap: spacing.sm }}>
            <Skeleton width="60%" height={26} />
            <Skeleton width="100%" height={14} />
            <Skeleton width="80%" height={14} />
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{body}</ScrollView>
      )}
    </View>
  );
}
