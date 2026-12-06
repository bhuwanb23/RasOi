import type { StorageClass } from './food';
export type { StorageClass };
export type InventoryStatus = 'active' | 'frozen' | 'used' | 'tossed' | 'expired';

export interface InventoryItem {
  id: number;
  foodItemId: number | null;   // integer FK → food_items.id (nullable for free-text items)
  name: string;
  quantityG: number;           // grams; 500 g default when not parseable — see schema comment
  storage: StorageClass;
  addedVia: 'scan' | 'manual' | 'quick_add';
  addedDate: string;           // ISO date
  estimatedExpiry: string | null; // ISO date, ESTIMATE ONLY
  status: InventoryStatus;
}
export type OutcomeKind = 'used' | 'frozen' | 'tossed' | 'partial_used' | 'still_have';
export interface Outcome {
  id: number;
  inventoryItemId: number;
  outcome: OutcomeKind;
  outcomeDate: string;
  kgInvolved: number;
  kgCounted: number;           // 0 for partial_used — unknown portion, never guessed
  rupeeValueEst: number;       // "value of food cooked (est.)" — never "saved"
  co2eScenarioKg: number;      // scenario input; displacement applied at report time
  associatedRecipeId: number | null;
  createdAt: string;
}
