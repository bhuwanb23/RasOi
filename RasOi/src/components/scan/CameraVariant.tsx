/**
 * Variant A — camera capture + Mirage analysis. RENDERS ONLY WHEN isMirageEnabled() = true.
 * SPIKE BRANCH (spike/d1-mirage) — UNVERIFIED; master and the demo path do not include this.
 *
 * Native path implemented against the INSTALLED react-native-vision-camera v5.2.5 Nitro API
 * (the spec's snapshot takePhoto is v4 and does not exist). Mirage analysis: capture →
 * analyzeCapturedImage (D.2) → on success, B.4 with detections JSON
 * (needs isMirageEnabled() + all six gates pass); on failure, B.14 Error 2 with the
 * always-works type-to-add fallback. 10 s auto-cancel → Error 2. The captured frame is
 * the frozen background during analysis; Cancel → type instead is always available.
 * MILLISECONDS NEVER GO TO THE USER.
 *
 * Reminder: the vision-camera config plugin was intentionally removed (Phase A.3 —
 * it crashes expo prebuild). Permissions must be added to the Android manifest and
 * iOS Info.plist MANUALLY if the Phase D spike passes.
 * Phase E.2: capture pulse ring + shutter flash (reduced-motion aware). Still spike-gated — never runs in the default build.
 */
import { useRef, useState, useEffect, useMemo } from 'react';
import { View, Linking, Image, ActivityIndicator, Animated } from 'react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { haptics } from '../../lib/utils/haptics';
import { Text, FAB, IconButton, Button } from 'react-native-paper';
import { useRouter, useIsFocused } from 'expo-router';
import { safeGoBack } from '../../lib/utils/navigation';
import { Camera, useCameraDevice, useCameraPermission, usePhotoOutput } from 'react-native-vision-camera';
import { spacing } from '../../theme';
import { ErrorState } from '../common/ErrorState';
import { analyzeCapturedImage } from '../../lib/ai/captureAndAnalyze';
import { initModel } from '../../lib/ai/mirageService';
import { FOOD_ITEMS } from '../../lib/data/foodItems';

export default function CameraVariant() {
  const router = useRouter();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const [torchOn, setTorchOn] = useState(false);
  const [phase, setPhase] = useState<'viewfinder' | 'analyzing' | 'failed'>('viewfinder');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFocused = useIsFocused();
  const photoOutput = usePhotoOutput();
  const reducedMotion = useReducedMotion();
  // E.2 — capture pulse + shutter flash (both native-driver; reduced motion → static/off)
  // Stable animation objects via useMemo — no ref read during render (React Compiler rule).
  const pulse = useMemo(() => new Animated.Value(1), []);
  const flash = useMemo(() => new Animated.Value(0), []);
  useEffect(() => {
    if (reducedMotion || phase !== 'viewfinder') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion, phase, pulse]);

  useEffect(() => {
    // Kick off engine init on mount so the first capture isn't a cold start surprise;
    // failure here is fine — analyzeCapturedImage reports success=false and we show Error 2.
    void initModel();
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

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

  const clearTimer = () => { if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null; } };

  /** B.4 payload: items Mirage+mapper could place on the seed; user edits/confirms everything. */
  const detectionsParam = (items: Array<{ foodItemSlug: string; name: string; confidence: number; mappingMethod?: 'exact' | 'alias' | 'fuzzy' }>, unmapped: string[]) => {
    const rows = items.map((it) => {
      const seed = FOOD_ITEMS.find((f) => f.slug === it.foodItemSlug);
      const piece = seed?.unit === 'piece';
      return {
        slug: it.foodItemSlug,
        name: it.name,
        confidence: it.confidence,
        mappingMethod: it.mappingMethod,
        storage: 'fridge' as const,
        quantity: piece ? (it.foodItemSlug === 'eggs' ? 6 : 1) : 500,
        unit: piece ? 'piece' : 'g',
        suggestions: unmapped.length > 0 ? unmapped.slice(0, 3) : undefined,
      };
    });
    return JSON.stringify(rows);
  };

  const onCapture = async () => {
    haptics.medium();   // E.3 — confirms the photo was taken
    let filePath: string | null = null;
    try {
      const file = await photoOutput.capturePhotoToFile({ flashMode: torchOn ? 'on' : 'off' }, {});
      filePath = file?.filePath ?? null;
      if (!filePath) { router.replace('/manual-add'); return; }
    } catch {
      // Never crash the tab on a capture failure — offer the always-works path.
      router.replace('/manual-add');
      return;
    }
    const uri = `file://${filePath}`;
    // E.2 — shutter flash: white overlay that fades to reveal the frozen frame (see analyzing branch)
    if (!reducedMotion) {
      flash.setValue(0);
      Animated.sequence([
        Animated.timing(flash, { toValue: 0.65, duration: 120, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 0, duration: 160, useNativeDriver: true }),
      ]).start();
    }
    setCapturedUri(uri);
    setPhase('analyzing');
    // Hard cap: 10 s inference budget — then Error 2, never a hung spinner.
    clearTimer();
    timeoutRef.current = setTimeout(() => setPhase('failed'), 10_000);

    try {
      const result = await analyzeCapturedImage(uri);
      clearTimer();
      if (__DEV__) console.log(`Mirage inference: ${result.inferenceTimeMs}ms (DEV ONLY — never user-facing)`);
      if (result.success) {
        router.replace({ pathname: '/scan-results', params: { imageUri: uri, detections: detectionsParam(result.items, result.unmappedLabels) } });
      } else {
        setPhase('failed');
      }
    } catch (err) {
      console.warn('[scan] analyze failed', err);
      clearTimer();
      setPhase('failed');
    }
  };

  if (phase === 'analyzing' && capturedUri) {
    // Frozen captured frame — never the live feed. Copy is fixed; no timing claims.
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <Image source={{ uri: capturedUri }} style={{ position: 'absolute', inset: 0 }} resizeMode="cover" accessibilityLabel="Your captured photo" />
        <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md }}>
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text variant="bodyLarge" style={{ color: '#fff', textAlign: 'center' }}>Looking at your food…</Text>
          <Text variant="bodySmall" style={{ color: '#E8E8E0', textAlign: 'center' }}>This may take a few seconds.</Text>
          <Button mode="text" textColor="#FFFFFF" onPress={() => { clearTimer(); router.replace('/manual-add'); }}>
            Cancel → type instead
          </Button>
        </View>
        {/* E.2 — shutter flash fading over the frozen frame */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', inset: 0, backgroundColor: '#FFFFFF', opacity: flash }} />
      </View>
    );
  }

  if (phase === 'failed') {
    // B.14 Error 2 — honest failure, always-works fallback. No Mirage mention in copy.
    return (
      <ErrorState
        icon="🧺"
        title="Couldn’t identify items"
        body="RasOi couldn’t make out what’s in the photo. Typing what you have always works."
        primaryAction={{ label: 'Type items instead →', onPress: () => router.replace('/manual-add') }}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Camera isActive={isFocused} device={device} outputs={[photoOutput]} torchMode={torchOn ? 'on' : 'off'} style={{ flex: 1 }} />

      {/* Header overlay: back + flash */}
      <View style={{ position: 'absolute', top: 48, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
        <IconButton icon="arrow-left" iconColor="#fff" onPress={() => safeGoBack(router)} accessibilityLabel="Back" />
        <IconButton icon={torchOn ? 'lightbulb-on' : 'lightbulb-outline'} iconColor="#fff" onPress={() => setTorchOn((v) => !v)} accessibilityLabel="Toggle flash" />
      </View>

      {/* Aim overlay */}
      <View style={{ position: 'absolute', left: spacing.xl, right: spacing.xl, top: '30%', bottom: '38%', borderWidth: 2, borderStyle: 'dashed', borderColor: '#2E7D32', borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="bodyMedium" style={{ color: '#fff', textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 8, padding: spacing.xs }}>
          Point at your fridge{'\n'}or kitchen counter
        </Text>
      </View>

      {/* E.2 — pulse ring around the capture FAB (reduced motion: static ring, no loop) */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', bottom: 96, alignSelf: 'center', width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#C8E6C9', transform: [{ scale: reducedMotion ? 1 : pulse }] }} />

      {/* Capture + always-works fallback */}
      <FAB icon="camera" accessibilityLabel="Capture" onPress={onCapture}
        style={{ position: 'absolute', bottom: 96, alignSelf: 'center', backgroundColor: '#2E7D32', width: 72, height: 72, borderRadius: 36, justifyContent: 'center' }} color="#fff" />
      <Button mode="text" textColor="#fff" onPress={() => router.replace('/manual-add')} style={{ position: 'absolute', bottom: 48, alignSelf: 'center' }}>
        Type instead →
      </Button>
    </View>
  );
}
