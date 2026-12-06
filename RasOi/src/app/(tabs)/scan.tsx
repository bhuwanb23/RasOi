/**
 * B.3 — Scan tab. Demo-safe by default.
 * CAMERA_AVAILABLE flips to true ONLY in Phase D, after the on-device spike passes —
 * never without testing on the actual demo phone. Until then this tab IS the
 * Type-to-Add screen (Variant B): a fully working screen, no broken tab, no error state.
 */
import ManualAddScreen from '../manual-add';
import { ErrorState } from '../../components/common/ErrorState';
import { useRouter } from 'expo-router';

const CAMERA_AVAILABLE = false; // Phase D decision — do not flip casually

export default function ScanScreen() {
  const router = useRouter();
  if (!CAMERA_AVAILABLE) return <ManualAddScreen />;

  // Variant A (camera). Lazy-required so the demo build never evaluates
  // vision-camera modules until the Phase D spike proves them on-device.
  try {
    const CameraVariant = require('../../components/scan/CameraVariant').default;
    return <CameraVariant />;
  } catch {
    return (
      <ErrorState
        icon="📷"
        title="Camera unavailable"
        body="The camera could not start on this device. Typing always works instead."
        primaryAction={{ label: 'Type items instead →', onPress: () => router.replace('/manual-add') }}
      />
    );
  }
}
