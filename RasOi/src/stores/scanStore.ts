/**
 * A.8 spec — scan session (temporary). No AI code exists in this build.
 * Capture activates only if the Phase-D on-device spike passes; until then this store
 * holds manually-typed drafts. Nothing is written until the user confirms.
 */
import { create } from 'zustand';
import type { DetectedItem, OCRResult } from '../types/scan';
import type { StorageClass } from '../types/food';
import { useInventoryStore } from './inventoryStore';
import { parseQuantityToGrams } from '../lib/utils/unitConversions';

interface ScanState {
  detectedItems: DetectedItem[];
  isProcessing: boolean;               // always false in this build (no inference runs)
  capturedImageUri: string | null;
  ocrResults: OCRResult[];
  setProcessing: (v: boolean) => void;
  setCapturedImageUri: (uri: string | null) => void;
  setDetectedItems: (items: DetectedItem[]) => void;
  removeDetectedItem: (index: number) => void;
  editDetectedItem: (index: number, fields: Partial<DetectedItem>) => void;
  confirmAndAddToInventory: () => void;
  clearScanSession: () => void;
}

export const useScanStore = create<ScanState>((set, get) => ({
  detectedItems: [],
  isProcessing: false,
  capturedImageUri: null,
  ocrResults: [],

  setProcessing: (v) => set({ isProcessing: v }),
  setCapturedImageUri: (uri) => set({ capturedImageUri: uri }),
  setDetectedItems: (items) => set({ detectedItems: items }),

  removeDetectedItem: (index) => set((s) => ({ detectedItems: s.detectedItems.filter((_, i) => i !== index) })),

  editDetectedItem: (index, fields) =>
    set((s) => ({
      detectedItems: s.detectedItems.map((d, i) => (i === index ? { ...d, ...fields } : d)),
    })),

  confirmAndAddToInventory: () => {
    const inventory = useInventoryStore.getState();
    for (const d of get().detectedItems) {
      inventory.addItem({
        foodItemIdOrSlug: d.foodItemSlug,
        name: d.name,
        quantityG: parseQuantityToGrams(d.quantity) ?? 500,
        storage: (d.storage ?? 'fridge') as StorageClass,
        addedVia: 'quick_add',
      });
    }
    get().clearScanSession();
  },

  clearScanSession: () => set({ detectedItems: [], capturedImageUri: null, ocrResults: [], isProcessing: false }),
}));
