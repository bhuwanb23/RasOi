/**
 * B.2 — Home / Dashboard. SHELL DATA: hardcoded placeholders, no store calls.
 * Replace with Zustand store data in Phase C (grep -rn "SHELL DATA" src/).
 * Metric labels are absolute (see decision-log): never "₹ saved", never point-CO₂e.
 */
import { ScrollView, View } from 'react-native';
import { Text, Appbar, Card, List, Button, Chip, IconButton } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { palette, spacing } from '../../theme';
import { UrgencyChip } from '../../components/common/UrgencyChip';
import { EmptyState } from '../../components/common/EmptyState';

// ═══════════════════════════════════════════════
// SHELL DATA — Replace with Zustand store in Phase C
// Search: "SHELL DATA" to find all replacement points
// ═══════════════════════════════════════════════
const SHELL_HAS_ITEMS = true;

const SHELL_USE_SOON = [
  { id: 1, name: 'Coriander', nameTamil: 'கொத்தமல்லி', icon: '🌿', storage: 'Fridge', daysLeft: 0 },
  { id: 2, name: 'Milk',      nameTamil: 'பால்',         icon: '🥛', storage: 'Fridge', daysLeft: 0 },
  { id: 3, name: 'Tomato',    nameTamil: 'தக்காளி',       icon: '🍅', storage: 'Fridge', daysLeft: 2 },
  { id: 4, name: 'Toor Dal',  nameTamil: 'தூவர் பருப்பு', icon: '🫘', storage: 'Fridge', daysLeft: 3 },
];
const SHELL_EXTRA_COUNT = 2;

const SHELL_COOK_FIRST = {
  slug: 'coriander-chutney',
  name: 'Coriander Chutney',
  cookTime: 15,
  atRiskIngredients: [
    { name: 'Coriander', daysLeft: 0, urgency: 'critical' as const },
    { name: 'Coconut',   daysLeft: 3, urgency: 'warning'  as const },
  ],
  atRiskCount: 2,
};
const SHELL_IMPACT_TEASER = {
  itemsUsed: 4, itemsTotal: 7,
  foodCooked: 180,
  co2eMin: 0.3, co2eMax: 0.8,
};
// ═══════════════════════════════════════════════
// SHELL DATA END
// ═══════════════════════════════════════════════

const COLOR_TEXT = '#1A1A1A';
const COLOR_MUTED = '#6B6B60';
const URGENCY_TEXT = { critical: '#C62828', warning: '#B26A00' } as const;

export default function HomeScreen() {
  const router = useRouter();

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
        {SHELL_HAS_ITEMS ? (
          <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: palette.surfaceVariant }}>
            {SHELL_USE_SOON.map((item, i) => (
              <View key={item.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: palette.surfaceVariant, marginHorizontal: spacing.md }} /> : null}
                <List.Item
                  title={item.name}
                  description={item.storage}
                  left={() => <Text style={{ fontSize: 22, alignSelf: 'center', paddingLeft: spacing.sm }}>{item.icon}</Text>}
                  right={() => <View style={{ justifyContent: 'center', paddingRight: spacing.sm }}><UrgencyChip daysLeft={item.daysLeft} size="sm" /></View>}
                />
              </View>
            ))}
            <Button mode="text" textColor="#2E7D32" onPress={() => router.push('/(tabs)/inventory')} style={{ alignSelf: 'flex-start', marginLeft: spacing.sm, marginBottom: spacing.xs }}>
              + {SHELL_EXTRA_COUNT} more items expiring this week →
            </Button>
          </Card>
        ) : (
          <Card mode="outlined" style={{ marginHorizontal: spacing.md, borderRadius: 16 }}>
            <EmptyState icon="🎉" title="Nothing expiring soon" body="Your kitchen is in good shape. Add items when you bring groceries home." actionLabel="Add Items →" onAction={() => router.push('/manual-add')} />
          </Card>
        )}

        {/* Section 2 — Cook this first */}
        <Card mode="elevated" elevation={2} style={{ marginHorizontal: spacing.md, borderRadius: 16, marginTop: spacing.sm }}>
          <Card.Content style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: COLOR_MUTED }}>Cook this first</Text>
              <Chip compact style={{ backgroundColor: '#C8E6C9' }} textStyle={{ color: '#2E7D32', fontSize: 11 }}>#1 MATCH</Chip>
            </View>
            <Text variant="titleMedium" style={{ color: COLOR_TEXT }}>🍳 {SHELL_COOK_FIRST.name}</Text>
            <Text variant="labelLarge" style={{ color: COLOR_MUTED }}>Uses:</Text>
            {SHELL_COOK_FIRST.atRiskIngredients.map((ing) => (
              <Text key={ing.name} variant="bodyMedium" style={{ color: URGENCY_TEXT[ing.urgency] }}>
                ● {ing.name} ({ing.daysLeft <= 0 ? 'use today' : `~${ing.daysLeft} days left`})
              </Text>
            ))}
            <Text variant="labelLarge" style={{ color: COLOR_MUTED }}>{SHELL_COOK_FIRST.cookTime} min · {SHELL_COOK_FIRST.atRiskCount} at-risk items</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs }}>
              <Button mode="outlined" textColor="#2E7D32" style={{ borderColor: '#2E7D32' }} onPress={() => router.push(`/recipe/${SHELL_COOK_FIRST.slug}`)}>See Recipe</Button>
              <Button mode="text" textColor="#2E7D32" onPress={() => router.push('/recipe/suggestions')}>More Recipes →</Button>
            </View>
          </Card.Content>
        </Card>

        {/* Section 3 — This week impact teaser (absolute labels; no savings framing) */}
        <List.Subheader style={{ textTransform: 'uppercase', color: COLOR_MUTED, paddingBottom: 0 }}>This week</List.Subheader>
        <Card mode="outlined" onPress={() => router.push('/(tabs)/impact')} style={{ marginHorizontal: spacing.md, borderRadius: 16, borderColor: palette.surfaceVariant }}>
          <Card.Content style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>Items used</Text>
              <Text variant="bodyLarge">
                <Text style={{ color: '#4CAF50', fontWeight: '700' }}>{SHELL_IMPACT_TEASER.itemsUsed}</Text>
                <Text style={{ color: COLOR_MUTED }}> of {SHELL_IMPACT_TEASER.itemsTotal}</Text>
              </Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>Food cooked</Text>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>~₹{SHELL_IMPACT_TEASER.foodCooked} (est.)</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>CO₂e range</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text variant="bodyLarge" style={{ color: COLOR_TEXT }}>~{SHELL_IMPACT_TEASER.co2eMin}–{SHELL_IMPACT_TEASER.co2eMax} kg</Text>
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
