/**
 * Phase D.1 — Mirage (Cactus, on-device vision) service. **UNVERIFIED. SPIKE BRANCH ONLY.**
 *
 * Status as of 6 Dec 2026 (spike/d1-mirage branch; NOT in master, NOT in the demo path):
 *  - `Cactus-Compute/mirage` HF repo ships a single `mirage.cact` (~21.6 MB). The RN registry
 *    (modelRegistry.ts) requires weights/*-int4.zip AND *-int8.zip siblings — Mirage does NOT
 *    match, so registry init is impossible by design. The RN package native layer can, however,
 *    load a LOCAL FILE PATH: `new CactusLM({ model: 'file:///abs/mirage.cact' })` — download()
 *    becomes a no-op and init() passes the path to native `cactus.init()`. That is the only
 *    viable wiring and it is implemented below.
 *  - The SDK vision path resizes every input image to 128×128 before inference (see
 *    native/Cactus.ts → CactusImage.resize(path, 128, 128, 1)). 128×128 on Indian produce
 *    close-ups is a serious quality risk; our 4 Dec in-house test already produced generic
 *    labels ("vegetables", "leaf", "super"). Gate 4 (≥80% top-1 on the 60-item set) may fail
 *    for this reason alone — that is what the spike measures.
 *  - Peer-dependency reality: every published cactus-react-native version requires
 *    react-native-nitro-modules ^0.33.9, while react-native-vision-camera 5.2.5 requires
 *    >=0.37.2. Installed with --legacy-peer-deps forcing nitro-modules 0.37.2. Whether
 *    cactus works correctly against nitro 0.37.2 is UNKNOWN until the dev build runs.
 *  - No dev-build/EAS APK has ever been produced: native modules are UNTESTED end-to-end.
 *    Nothing here is verified until the 8 Dec gated spike runs on the demo phone.
 *  - Binding honesty: no user-facing copy, demo narration, Devpost text, or README anywhere
 *    may claim Mirage works, until all six gates pass on the demo phone with measured numbers.
 *
 * Sideload (device, one-time): the 21,611,043-byte `mirage.cact` (verified via HF CDN
 * Content-Length 6 Dec 2026) is NOT bundled in the APK (20.6 MiB — keep bundle ≤45 MB for
 * side-load; see README size note). It is downloaded once to the app documentDirectory by
 * `downloadMirageModel()`, a __DEV__ helper for the spike; production wiring is Phase D.2
 * and only if the spike passes.
 *
 * create Mirage output contract (unverified, per in-house testing): a free-text/JSON-ish
 * string, e.g. {"objects":[{"label":"tomato","score":0.92}],"text":[...]} inside possibly
 * fenced markdown. parseMirageOutput() tolerates fences and re-extracts with regexes;
 * anything unparseable returns null. Never throws.
 */
import { CactusLM } from 'cactus-react-native';
import { parseMirageOutput, type MirageObject, type MirageOcrText } from './mirageParse';
export { parseMirageOutput, type MirageObject, type MirageOcrText } from './mirageParse';
import type { CactusLMMessage, CactusLMCompleteResult } from 'cactus-react-native';
import * as FileSystem from 'expo-file-system/legacy';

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

// ── availability state (set by initModel(); isAvailable() is synchronous) ──────────────
let engine: CactusLM | null = null;
let modelPathCached: string | null = null;
let initInFlight: Promise<boolean> | null = null;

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
 * Network required (spike machine only). Not wired into any Tier-1 screen or build config.
 * Returns the local path on success, null otherwise. Never called in the demo path.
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
        const total = MIRAGE_MODEL_BYTES;
        if (progress.totalBytesExpectedToWrite > 0) {
          onProgress?.(Math.min(1, progress.totalBytesWritten / total));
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

/** One-time engine init. Cold start is a spike measurement. Returns true on success. */
export async function initModel(): Promise<boolean> {
  if (engine) return true;
  if (initInFlight) return initInFlight;
  initInFlight = (async () => {
    try {
      const exists = await mirageModelExists();
      if (!exists) {
        console.warn('[mirage] initModel: model file not present at', getMirageModelPath());
        return false;
      }
      modelPathCached = getMirageModelPath();
      const instance = new CactusLM({ model: `file://${modelPathCached}` });
      await instance.init();
      engine = instance;
      return true;
    } catch (err) {
      console.warn('[mirage] initModel failed', err);
      engine = null;
      return false;
    } finally {
      initInFlight = null;
    }
  })();
  return initInFlight;
}

export function isAvailable(): boolean {
  return engine !== null;
}

/**
 * Run Mirage on one captured image. Returns null on ANY failure (never throws).
 * IMPORTANT: the SDK resizes `images[]` to 128×128 internally before inference.
 */
export async function analyzeImage(imageUri: string): Promise<MirageAnalysis | null> {
  const ok = await initModel();
  if (!ok || !engine) return null;
  const prompt =
    'List every food item in the image. For each item output its label and an approximate ' +
    'confidence from 0 to 1. Also transcribe any visible text (e.g. printed dates). ' +
    'Respond as JSON with keys "objects" (array of {"label","confidence"}) and "text" (array of strings).';
  const messages: CactusLMMessage[] = [{ role: 'user', content: prompt, images: [imageUri] }];
  const started = Date.now();
  let result: CactusLMCompleteResult;
  try {
    result = await engine.complete({ messages, options: { maxTokens: 512, temperature: 0 } });
  } catch (err) {
    console.warn('[mirage] complete() threw', err);
    return null;
  }
  const inferenceTimeMs = Date.now() - started;
  const raw = typeof result?.response === 'string' ? result.response : '';
  const parsed = parseMirageOutput(raw);
  return {
    objects: parsed?.objects ?? [],
    ocrTexts: parsed?.ocrTexts ?? [],
    rawResponse: raw,
    inferenceTimeMs,
    success: result?.success === true,
  };
}

