import type { StorageClass } from './food';
/** One detected item in the (spike-gated) scan flow. inert until the camera spike passes. */
export interface DetectedItem {
  name: string;
  confidence: number | null;
  foodItemSlug: string | null;
  quantity: string;          // display text, e.g. "2 bunches", "500 g"
  storage: StorageClass;
}
export interface OCRResult {
  text: string;
  confidence: number | null;
}
