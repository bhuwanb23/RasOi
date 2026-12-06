import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, spacing } from '../../theme';

interface Props { icon: keyof typeof MaterialCommunityIcons.glyphMap; title: string; body: string; }
export function OnboardingSlide({ icon, title, body }: Props) {
  return (
    <View style={{ gap: spacing.md, alignItems: 'center', paddingHorizontal: spacing.xl }}>
      <MaterialCommunityIcons name={icon} size={88} color={palette.primary} />
      <Text variant="headlineSmall" style={{ textAlign: 'center', color: palette.onSurface }}>{title}</Text>
      <Text variant="bodyLarge" style={{ textAlign: 'center', color: palette.onSurfaceVariant }}>{body}</Text>
    </View>
  );
}
