import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { palette, spacing } from '../../theme';

export function AppHeader({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}>
      <Text variant="titleLarge" style={{ color: palette.primary, fontWeight: '700' }}>{title}</Text>
      {right}
    </View>
  );
}
