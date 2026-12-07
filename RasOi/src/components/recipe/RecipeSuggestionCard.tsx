/**
 * Phase B spec — suggestion card for Cook-tonight lists. Presentation only; scoring is Phase C.
 * "#1 MATCH" badge shows only when isBestMatch. At-risk ingredient dots use urgency colors.
 */
import { memo } from 'react';
import { View } from 'react-native';
import { Text, Card, Chip } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';

export interface AtRiskIngredient {
  name: string;
  daysLeft: number;
  urgency: string; // 'critical' | 'warning' | 'safe' (free-form; mapped defensively)
}

export interface RecipeSuggestionCardProps {
  id: number;
  name: string;
  cookTime: number;
  atRiskIngredients: AtRiskIngredient[];
  atRiskCount: number;
  isBestMatch?: boolean;
  /** C.2 — always disclosed, never hidden math, e.g. "Uses 2 expiring item(s): … · Missing: Coconut" */
  explanation?: string;
  missingRequired?: string[];
  onPress: () => void;
}

const URGENCY_TEXT: Record<string, string> = {
  critical: '#C62828',
  warning: '#B26A00',
  safe: '#2E7D32',
};

export const RecipeSuggestionCard = memo(function RecipeSuggestionCard({ name, cookTime, atRiskIngredients, atRiskCount, isBestMatch = false, explanation, missingRequired, onPress }: RecipeSuggestionCardProps) {
  return (
    <Card mode="outlined" style={{ borderRadius: 16, borderColor: palette.surfaceVariant, marginBottom: 12 }} onPress={onPress} accessibilityRole="button" accessibilityLabel={`Recipe: ${name}`}>
      <Card.Content style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="labelLarge" style={{ textTransform: 'uppercase', color: palette.onSurfaceVariant }}>Cook tonight</Text>
          {isBestMatch ? (
            <Chip compact style={{ backgroundColor: '#C8E6C9' }} textStyle={{ color: '#2E7D32', fontSize: 11 }}>#1 BEST MATCH</Chip>
          ) : null}
        </View>
        <Text variant="titleMedium" style={{ color: palette.onSurface }}>{name}</Text>
        <Text variant="labelLarge" style={{ color: palette.onSurfaceVariant }}>⏱ {cookTime} min · {atRiskCount} at-risk item{atRiskCount === 1 ? '' : 's'}</Text>
        {atRiskIngredients.length > 0 ? (
          <View style={{ gap: 2 }}>
            {atRiskIngredients.map((i) => (
              <Text key={i.name} variant="bodyMedium" style={{ color: URGENCY_TEXT[i.urgency] ?? palette.onSurface }}>
                ● {i.name} ({i.daysLeft <= 0 ? 'use today' : i.daysLeft < 0 ? `overdue by ${-i.daysLeft}d` : `~${i.daysLeft}d left`})
              </Text>
            ))}
          </View>
        ) : null}
        {explanation ? <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>{explanation}</Text> : null}
        {missingRequired && missingRequired.length > 0 ? (
          <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>Missing: {missingRequired.join(', ')}</Text>
        ) : null}
      </Card.Content>
    </Card>
  );
});
