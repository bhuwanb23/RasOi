/**
 * Phase D.1 — Mirage (Cactus, on-device vision) service. **UNVERIFIED. SPIKE BRANCH ONLY.**
 *
 * Deliberate status (7 Dec 2026):
 *  - The 4 Dec in-house test failed: Mirage could not name produce in close-ups and its
 *    Latin-only OCR produced generic labels. The camera path is flag-gated OFF and the
 *    curated 30 recipes are the product floor.
 *  - `cactus-react-native`'s native build is INCOMPATIBLE with the Nitro version this SDK
 *    needs (EAS Gradle CMake failure: JHybridObject/HybridBase errors). Keeping the
 *    dependency would break every production APK, so it has been removed.
 *  - The pure parser (`mirageParse.ts`) is kept and executed by verify:phase-d. This file
 *    keeps the public API shape, but all engine functions are honest no-ops: they never
 *    fabricate a detection and never pretend the spike passed.
 *  - If a future spike is authorised: add cactus-react-native back WITH a matching
 *    react-native-nitro-modules version, then re-run all six gates on the demo phone.
 *    No user-facing copy, demo narration or Devpost text may claim Mirage works.
 */
import * as FileSystem from 'expo-file-system/legacy';
import { parseMirageOutput, type MirageObject, type MirageOcrText } from './mirageParse';
export { parseMirageOutput, type MirageObject, type MirageOcrText } from './mirageParse';

export const MIRAGE_MODEL_URL =
  'https://huggingface.co/Cactus-Compute/mirage/resolve/main/mirage.cact';
/** Redirect target observed 6 Dec 2026; the pinned file size is checksum-verified on disk by the spike runbook. */
export const MIRAGE_MODEL_BYTES = 21_611_043;
export const MIRAGE_MODEL_DIR = 'mirage';
export const MIRAGE_MODEL_FILE = 'mirage.cact';

export interface MirageAnalysis {
  objects: MirageObject[];
  ocrTexts: MirageOcrText[];
  rawResponse: string;
  inferenceTimeMs: number;   // wall-clock of the complete() call only (DEV/debug logs; never user-facing)
  success: boolean;          // model reported success (NOT a quality judgment)
}

export function getMirageModelPath(): string {
  // documentDirectory ends with '/' — concatenation is intentional
  return `${FileSystem.documentDirectory ?? ''}${MIRAGE_MODEL_DIR}/${MIRAGE_MODEL_FILE}`;
}

export async function mirageModelExists(): Promise<boolean> {
  try {
    const info = await FileSystem.getInfoAsync(getMirageModelPath());
    return info.exists;
  } catch {
    return false;
  }
}

/**
 * __DEV__ / spike helper — one-time download of mirage.cact (21.6 MB) from Hugging Face.
 * Kept for the runbook only; never called in the demo path and never bundled as an asset.
 */
export async function downloadMirageModel(onProgress?: (fraction: number) => void): Promise<string | null> {
  try {
    const dir = `${FileSystem.documentDirectory ?? ''}${MIRAGE_MODEL_DIR}`;
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => undefined);
    const dest = getMirageModelPath();
    const dl = FileSystem.createDownloadResumable(
      MIRAGE_MODEL_URL,
      dest,
      {},
      (progress) => {
        if (progress.totalBytesExpectedToWrite > 0) {
          onProgress?.(Math.min(1, progress.totalBytesWritten / MIRAGE_MODEL_BYTES));
        }
      }
    );
    const res = await dl.downloadAsync();
    if (!res?.uri) return null;
    return res.uri;
  } catch (err) {
    console.warn('[mirage] model download failed (spike helper)', err);
    return null;
  }
}

/** No native engine in this build — returns false, never throws. */
export async function initModel(): Promise<boolean> {
  console.warn('[mirage] native engine excluded from this build (spike not passed); curated fallback is the product.');
  return false;
}

export function isAvailable(): boolean {
  return false;
}

/** Returns null on every call — no fabricated detections, no fake success. */
export async function analyzeImage(_imageUri: string): Promise<MirageAnalysis | null> {
  return null;
}
