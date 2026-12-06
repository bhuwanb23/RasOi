import { View } from 'react-native';
import { Text, Surface, Chip } from 'react-native-paper';
import { palette, spacing, radius } from '../../theme';
import type { Recipe } from '../../types/recipe';

export function RecipeCard({ recipe, onPress }: { recipe: Recipe; onPress: () => void }) {
  return (
    <Surface elevation={1} style={{ borderRadius: radius.md, padding: spacing.md, marginVertical: spacing.xs, backgroundColor: palette.surface }}>
      <Text variant="titleMedium" style={{ color: palette.onSurface }} onPress={onPress}>{recipe.name}</Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs, alignItems: 'center', flexWrap: 'wrap' }}>
        <Text variant="bodySmall" style={{ color: palette.onSurfaceVariant }}>{recipe.timeMin} min</Text>
        {recipe.vegetarian ? <Chip compact style={{ backgroundColor: palette.urgencySafeBg }}>Veg</Chip> : <Chip compact style={{ backgroundColor: palette.urgencyCriticalBg }}>Egg/Meat</Chip>}
      </View>
    </Surface>
  );
}
