import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { palette, spacing } from '../../theme';
/** Placeholder overlay for the spike-gated camera path. */
export function ScanOverlay() {
  return (
    <View style={{ position: 'absolute', bottom: spacing.xl, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 999 }}>
      <Text variant="labelLarge" style={{ color: '#FFFFFF' }}>Point at your items</Text>
    </View>
  );
}
