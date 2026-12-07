/**
 * B.3 — Scan tab. Demo-safe by default.
 * The camera Variant A renders ONLY when isMirageEnabled() is true — set in src/lib/ai/aiConfig.ts,
 * which happens ONLY after the on-device spike passes on the demo phone (never casually, never remotely).
 * Until then this tab IS the Type-to-Add screen (Variant B): a fully working screen, no broken tab, no error state.
 */
import ManualAddScreen from '../manual-add';
import { ErrorState } from '../../components/common/ErrorState';
import { useRouter } from 'expo-router';
import { isMirageEnabled } from '../../lib/ai/aiConfig';

export default function ScanScreen() {
  const router = useRouter();
  if (!isMirageEnabled()) return <ManualAddScreen />;

  // Variant A (camera). Lazy-required so the demo build never evaluates
  // vision-camera modules until the Phase D spike proves them on-device.
  try {
    const CameraVariant = require('../../components/scan/CameraVariant').default;
    // eslint-disable-next-line react-hooks/error-boundaries -- try/catch guards only the lazy module require; component errors are caught by the root ErrorBoundary. This branch is unreachable while isMirageEnabled() is false.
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
