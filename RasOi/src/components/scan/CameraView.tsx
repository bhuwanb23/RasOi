import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, spacing } from '../../theme';

/**
 * SPIKE-GATED (Phase D). Deliberately does NOT import react-native-vision-camera:
 * importing native camera code here would crash Expo Go/web and is untested on device.
 * Capture is enabled only after a half-day spike on the demo phone reaches ≥80% top-1
 * on our own controlled 60-item set. Until then this placeholder is what ships.
 */
export function CameraView() {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl, borderWidth: 1.5, borderStyle: 'dashed', borderColor: palette.outline, borderRadius: 16 }}>
      <MaterialCommunityIcons name="camera-off-outline" size={48} color={palette.onSurfaceVariant} />
      <Text variant="titleMedium" style={{ color: palette.onSurface, textAlign: 'center' }}>Camera capture is not enabled yet</Text>
      <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant, textAlign: 'center' }}>
        RasOi types first. If our on-device spike passes on the demo phone, this screen activates.
      </Text>
    </View>
  );
}
