/**
 * B.2 — Home / Dashboard. LIVE: Use-Soon queue (inventoryStore.items — daysRemaining ≤ 0
 * first, ≤ 6 days after), "Cook this first" (C.2 engine), "This week" teaser (C.3/C.8 impactStore).
 * Metric labels are absolute (see decision-log): never "₹ saved", never point-CO₂e.
 */
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Card, List, Button, Chip, IconButton } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useRecipeStore } from '../../stores/recipeStore';
import { useImpactStore } from '../../stores/impactStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { palette, spacing } from '../../theme';
import { UrgencyChip } from '../../components/common/UrgencyChip';
import { Skeleton, SkeletonRow } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { foodIcon } from '../../lib/utils/foodIcons';
import { formatCO2e, formatRupees } from '../../lib/utils/formatters';

const COLOR_TEXT = '#1A1A1A';
const COLOR_MUTED = '#6B6B60';
const URGENCY_TEXT = { critical: '#C62828', warning: '#B26A00', safe: '#2E7D32' } as const;

export default function HomeScreen() {
  const router = useRouter();
  const cookTonight = useRecipeStore((st) => st.cookTonightRecipe);
  const thisWeek = useImpactStore((st) => st.thisWeek);
  const items = useInventoryStore((st) => st.items);
  const isLoading = useInventoryStore((st) => st.isLoading);
  useEffect(() => {
    useInventoryStore.getState().loadFromDB();
    useRecipeStore.getState().calculateSuggestions();
    useImpactStore.getState().loadAllStats();
  }, []);

  const useSoon = items.filter((i) => i.daysRemaining !== null && i.daysRemaining <= 6).slice(0, 4);
  const extraSoon = items.filter((i) => i.daysRemaining !== null && i.daysRemaining <= 6).length - useSoon.length;

  // E.1 — first populate only. Lists hydrate synchronously from SQLite after mount, so this
  // shows for a heartbeat at most; it exists so slow devices never see a blank dashboard.
  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
        <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
          <Appbar.Content title="RasOi" titleStyle={{ color: '#2E7D32', fontWeight: '700' }} subtitle="ரசோய்" subtitleStyle={{ color: COLOR_MUTED }} />
        </Appbar.Header>
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.sm }}>
          <List.Subheader style={{ textTransform: 'uppercase', color: COLOR_MUTED, paddingBottom: 0 }}>Use soon</List.Subheader>
          <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: palette.surfaceVariant }}>
            {[0, 1, 2].map((i) => <SkeletonRow key={i} />)}
          </Card>
          <List.Subheader style={{ textTransform: 'uppercase', color: COLOR_MUTED, paddingBottom: 0 }}>Cook this first</List.Subheader>
          <Card mode="elevated" elevation={2} style={{ marginHorizontal: spacing.md, borderRadius: 16, marginTop: spacing.sm }}>
            <Card.Content style={{ gap: spacing.xs }}>
              <Skeleton width="40%" height={14} />
              <Skeleton width="75%" height={22} />
              <Skeleton width="100%" height={14} />
              <Skeleton width="60%" height={14} />
            </Card.Content>
          </Card>
          <List.Subheader style={{ textTransform: 'uppercase', color: COLOR_MUTED, paddingBottom: 0 }}>This week</List.Subheader>
          <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16 }}>
            <Card.Content style={{ gap: spacing.sm }}>
              <Skeleton width="45%" height={16} />
              <Skeleton width="70%" height={22} />
              <Skeleton width="35%" height={16} />
            </Card.Content>
          </Card>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.Content
          title="RasOi"
          titleStyle={{ color: '#2E7D32', fontWeight: '700' }}
          subtitle="ரசோய்"
          subtitleStyle={{ color: COLOR_MUTED }}
        />
        <IconButton icon="cog" iconColor={COLOR_MUTED} onPress={() => router.push('/settings')} accessibilityLabel="Settings" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.sm }}>

        {/* Section 1 — Use soon queue */}
        <List.Subheader style={{ textTransform: 'uppercase', color: COLOR_MUTED, paddingBottom: 0 }}>Use soon</List.Subheader>
        {useSoon.length > 0 ? (
          <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: palette.surfaceVariant }}>
            {useSoon.map((item, i) => (
              <View key={item.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: palette.surfaceVariant, marginHorizontal: spacing.md }} /> : null}
                <List.Item
                  title={item.name}
                  description={item.storage_method === 'freezer' ? 'Freezer' : item.storage_method === 'counter' ? 'Counter' : 'Fridge'}
                  left={() => <Text style={{ fontSize: 22, alignSelf: 'center', paddingLeft: spacing.sm }}>{foodIcon(item.food_item_slug)}</Text>}
                  right={() => <View style={{ justifyContent: 'center', paddingRight: spacing.sm }}><UrgencyChip daysLeft={item.daysRemaining} size="sm" /></View>}
                  onPress={() => router.push('/(tabs)/inventory')}
                />
              </View>
            ))}
            <Button mode="text" textColor="#2E7D32" onPress={() => router.push('/(tabs)/inventory')} style={{ alignSelf: 'flex-start', marginLeft: spacing.sm, marginBottom: spacing.xs }}>
              {extraSoon > 0 ? `+ ${extraSoon} more items expiring this week →` : 'See pantry →'}
            </Button>
          </Card>
        ) : (
          <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16 }}>
            <EmptyState icon="🎉" title="Nothing expiring soon" body="Your kitchen is in good shape. Add items when you bring groceries home." actionLabel="Add Items →" onAction={() => router.push('/manual-add')} />
          </Card>
        )}

        {/* Section 2 — Cook this first (LIVE: C.2 engine via recipeStore; honest score, no hidden math) */}
        <Card mode="elevated" elevation={2} style={{ marginHorizontal: spacing.md, borderRadius: 16, marginTop: spacing.sm }}>
          <Card.Content style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: COLOR_MUTED }}>Cook this first</Text>
              {cookTonight && cookTonight.score > 0 ? (
                <Chip compact style={{ backgroundColor: '#C8E6C9' }} textStyle={{ color: '#2E7D32', fontSize: 11 }}>#1 BEST MATCH</Chip>
              ) : null}
            </View>
            {cookTonight ? (
              <>
                <Text variant="titleMedium" style={{ color: COLOR_TEXT }}>🍳 {cookTonight.recipeName}</Text>
                <Text variant="bodySmall" style={{ color: COLOR_MUTED }}>{cookTonight.scoreExplanation}{cookTonight.score > 0 ? '' : ' (recipe shown anyway — nothing urgent to use)'}</Text>
                {cookTonight.atRiskIngredientsUsed.length > 0 ? (
                  <>
                    <Text variant="labelLarge" style={{ color: COLOR_MUTED }}>Uses:</Text>
                    {cookTonight.atRiskIngredientsUsed.map((ing) => (
                      <Text key={ing.name} variant="bodyMedium" style={{ color: URGENCY_TEXT[ing.urgency] }}>
                        ● {ing.name} ({ing.daysLeft <= 0 ? 'use today' : `~${ing.daysLeft} days left`})
                      </Text>
                    ))}
                  </>
                ) : null}
                <Text variant="labelLarge" style={{ color: COLOR_MUTED }}>{cookTonight.cookTimeMinutes} min · {cookTonight.atRiskIngredientsUsed.length} at-risk item{cookTonight.atRiskIngredientsUsed.length === 1 ? '' : 's'}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs }}>
                  <Button mode="outlined" textColor="#2E7D32" style={{ borderColor: '#2E7D32' }} onPress={() => router.push(`/recipe/${cookTonight.slug}`)}>See Recipe</Button>
                  <Button mode="text" textColor="#2E7D32" onPress={() => router.push('/recipe/suggestions')}>More Recipes →</Button>
                </View>
              </>
            ) : (
              <>
                <Text variant="titleMedium" style={{ color: COLOR_TEXT }}>Nothing to match yet</Text>
                <Text variant="bodyMedium" style={{ color: COLOR_MUTED }}>Add what&apos;s in your kitchen and RasOi will suggest what to cook first. Even one item helps.</Text>
                <Button mode="outlined" textColor="#2E7D32" style={{ borderColor: '#2E7D32', alignSelf: 'flex-start' }} onPress={() => router.push('/manual-add')}>Add Items →</Button>
              </>
            )}
          </Card.Content>
        </Card>

        {/* Section 3 — This week impact teaser (absolute labels; no savings framing) */}
        <List.Subheader style={{ textTransform: 'uppercase', color: COLOR_MUTED, paddingBottom: 0 }}>This week</List.Subheader>
        <Card mode="outlined" onPress={() => router.push('/(tabs)/impact')} style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: palette.surfaceVariant }}>
          <Card.Content style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>Items used</Text>
              <Text variant="bodyLarge">
                <Text style={{ color: '#4CAF50', fontWeight: '700' }}>{thisWeek.itemsUsed}</Text>
                <Text style={{ color: COLOR_MUTED }}> of {thisWeek.itemsTotal}</Text>
              </Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>Food cooked</Text>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>~₹{formatRupees(thisWeek.foodCookedRupees)} (est.)</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>CO₂e range</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>~{formatCO2e(thisWeek.co2eLow)}–{formatCO2e(thisWeek.co2eHigh)} kg</Text>
                <Text variant="labelSmall" style={{ color: COLOR_MUTED }}>(est.)</Text>
              </View>
            </View>
            <Button mode="text" textColor={COLOR_MUTED} compact onPress={() => router.push('/settings')} style={{ alignSelf: 'flex-start' }}>
              Estimates · method in Settings →
            </Button>
          </Card.Content>
        </Card>

      </ScrollView>
    </View>
  );
}
