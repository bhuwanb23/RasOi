/**
 * Phase D.2 — capture → Mirage pipeline. Spike branch (spike/d1-mirage), UNVERIFIED.
 *
 * Replaces the supplied spec in these deliberate ways:
 *  - Camera capture stays in CameraVariant (react-native-vision-camera v5:
 *    usePhotoOutput() → photoOutput.capturePhotoToFile). The spec's
 *    cameraRef.current!.takePhoto(...) is v4 API and does not compile against v5.2.5.
 *  - No scanStore exists. The result flows to B.4 (scan-results) via the `detections`
 *    JSON navigation param (built 6 Dec for exactly this). Mirage never touches inventory.
 *  - OCR dates (extractDates / D.4) are NOT supplied — ocrDates is always empty, and no
 *    D.4 UI exists. Do not invent it.
 *  - The 10 s timeout lives in the CALLER (CameraVariant), which owns the UI lifecycle.
 */
import { analyzeImage, isAvailable } from './mirageService';
import { mapToFoodItems, type MappedFoodItem } from './foodMapper';

export interface CaptureResult {
  success: boolean;
  items: MappedFoodItem[];
  unmappedLabels: string[];
  ocrDates: string[];          // always empty until D.4 is supplied
  inferenceTimeMs: number;     // DEV/debug only — never user-facing, never in demo video
  imageUri: string;
}

/**
 * Analyze an already-captured image. Returns success=false (never throws) when the model
 * is unavailable, returns nothing parseable, or finds zero objects.
 */
export async function analyzeCapturedImage(imageUri: string): Promise<CaptureResult> {
  const fail = (inferenceTimeMs = 0): CaptureResult => ({
    success: false,
    items: [],
    unmappedLabels: [],
    ocrDates: [],
    inferenceTimeMs,
    imageUri,
  });

  if (!isAvailable()) {
    // isAvailable() is set only after initModel() resolves — callers must have awaited initModel.
    return fail();
  }

  const result = await analyzeImage(imageUri);
  if (!result || result.objects.length === 0) {
    return fail(result?.inferenceTimeMs ?? 0);
  }

  const { mapped, unmapped } = mapToFoodItems(result.objects);
  return {
    success: mapped.length > 0,
    items: mapped,
    unmappedLabels: unmapped,
    ocrDates: [], // D.4 not supplied — deliberately empty, no invention
    inferenceTimeMs: result.inferenceTimeMs,
    imageUri,
  };
}
