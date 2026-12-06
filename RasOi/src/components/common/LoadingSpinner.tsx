import { View, ActivityIndicator } from 'react-native';
import { palette } from '../../theme';

export function LoadingSpinner() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={palette.primary} />
    </View>
  );
}
