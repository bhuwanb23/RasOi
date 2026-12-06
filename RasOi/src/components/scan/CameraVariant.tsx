/**
 * Variant A — camera capture (renders ONLY when CAMERA_AVAILABLE = true, i.e. Phase D).
 * NEVER RUN ON A DEVICE. Implemented against the INSTALLED react-native-vision-camera
 * v5.2.5 Nitro API — the spec snippet targeted the pre-v5 API (photo={true},
 * camera.current.takePhoto()), which does not exist. Untested end to end.
 *
 * Reminder: the vision-camera config plugin was intentionally removed (Phase A.3 —
 * it crashes expo prebuild). Permissions must be added to the Android manifest and
 * iOS Info.plist MANUALLY if the Phase D spike passes — cameraPermissionText in
 * app.json is inert without the native config.
 */
import { useRef, useState, useEffect } from 'react';
import { View, Linking } from 'react-native';
import { Text, FAB, IconButton, Button } from 'react-native-paper';
import { useRouter, useIsFocused } from 'expo-router';
import { Camera, useCameraDevice, useCameraPermission, usePhotoOutput } from 'react-native-vision-camera';
import { spacing } from '../../theme';
import { ErrorState } from '../common/ErrorState';

export default function CameraVariant() {
  const router = useRouter();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const [torchOn, setTorchOn] = useState(false);
  const isFocused = useIsFocused();
  const photoOutput = usePhotoOutput();

  useEffect(() => {
    if (!hasPermission && canRequestPermission) requestPermission();
  }, [hasPermission, canRequestPermission, requestPermission]);

  if (!hasPermission) {
    return (
      <ErrorState
        icon="📷"
        title="Camera access needed"
        body="To scan your fridge, RasOi needs camera permission."
        primaryAction={{ label: 'Open Settings', onPress: () => Linking.openSettings() }}
        secondaryAction={{ label: 'Type items instead →', onPress: () => router.replace('/manual-add') }}
      />
    );
  }
  if (device == null) {
    return (
      <ErrorState
        icon="📷"
        title="No camera found"
        body="This device has no usable camera for scanning. Typing always works instead."
        primaryAction={{ label: 'Type items instead →', onPress: () => router.replace('/manual-add') }}
      />
    );
  }

  const onCapture = async () => {
    try {
      const file = await photoOutput.capturePhotoToFile({ flashMode: torchOn ? 'on' : 'off' }, {});
      router.push({ pathname: '/scan-results', params: { imageUri: `file://${file.filePath}` } });
    } catch {
      // Never crash the tab on a capture failure — offer the always-works path.
      router.push('/manual-add');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Camera isActive={isFocused} device={device} outputs={[photoOutput]} torchMode={torchOn ? 'on' : 'off'} style={{ flex: 1 }} />

      {/* Header overlay: back + flash */}
      <View style={{ position: 'absolute', top: 48, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
        <IconButton icon="arrow-left" iconColor="#fff" onPress={() => router.back()} accessibilityLabel="Back" />
        <IconButton icon={torchOn ? 'lightbulb-on' : 'lightbulb-outline'} iconColor="#fff" onPress={() => setTorchOn((v) => !v)} accessibilityLabel="Toggle flash" />
      </View>

      {/* Aim overlay */}
      <View style={{ position: 'absolute', left: spacing.xl, right: spacing.xl, top: '30%', bottom: '38%', borderWidth: 2, borderStyle: 'dashed', borderColor: '#2E7D32', borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="bodyMedium" style={{ color: '#fff', textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 8, padding: spacing.xs }}>
          Point at your fridge{'\n'}or kitchen counter
        </Text>
      </View>

      {/* Capture + always-works fallback */}
      <FAB icon="camera" accessibilityLabel="Capture" onPress={onCapture}
        style={{ position: 'absolute', bottom: 96, alignSelf: 'center', backgroundColor: '#2E7D32', width: 72, height: 72, borderRadius: 36, justifyContent: 'center' }} color="#fff" />
      <Button mode="text" textColor="#fff" onPress={() => router.replace('/manual-add')} style={{ position: 'absolute', bottom: 48, alignSelf: 'center' }}>
        Type instead →
      </Button>
    </View>
  );
}
