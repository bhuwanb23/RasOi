import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { CameraView } from '../../components/scan/CameraView';
import { spacing, palette } from '../../theme';

export default function ScanScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: palette.surface, padding: spacing.lg, justifyContent: 'center', gap: spacing.lg }}>
      <CameraView />
      <View style={{ gap: spacing.sm }}>
        <Button mode="contained" icon="keyboard" onPress={() => router.push('/manual-add')}>Type what you have</Button>
        <Text variant="bodySmall" style={{ textAlign: 'center', color: palette.onSurfaceVariant }}>Typing takes 3 seconds and always works. Camera capture ships only if our on-device test passes.</Text>
      </View>
    </View>
  );
}
