/** Core food-item type — A.6 schema (SQLite food_items). All shelf-life values are ESTIMATES. */
export type StorageClass = 'counter' | 'fridge' | 'freezer';
export type FoodCategory = 'vegetable' | 'fruit' | 'staple' | 'protein' | 'dairy' | 'spice' | 'condiment' | 'cooked';

export type Co2eCategory =
  | 'apples' | 'bananas' | 'barley' | 'maize' | 'milk' | 'nuts' | 'oatmeal'
  | 'onions_leeks' | 'other_fruit' | 'other_pulses' | 'other_vegetables' | 'peas'
  | 'potatoes' | 'poultry' | 'rice' | 'root_vegetables' | 'soy_milk' | 'tofu'
  | 'tomatoes' | 'wheat_rye' | 'beet_sugar' | 'berries_grapes';

export interface FoodItem {
  slug: string;                 // stable authoring key (DB links recipes via this slug)
  name: string;                 // English display name
  nameTamil?: string;           // Reviewed labels only; none reviewed yet
  category: FoodCategory;
  unit: 'kg' | 'L' | 'piece';
  pricePerUnitInr: number;      // ESTIMATE — mid-range Indian retail, Dec 2026 (not live, not Madurai-specific; location TBD)
  shelfLifeCounterDays: number | null;
  shelfLifeFridgeDays: number | null;
  shelfLifeFreezerDays: number | null;
  co2ePerKg: number | null;     // kg CO₂e per kg; NULL = no verified factor — excluded from CO₂e tallies
  co2eCategory: Co2eCategory | null;
  co2eNote?: string;
  storageTip?: string;          // practical advice; never presented as a measurement
  /**
   * C.1 — USER-SUPPLIED kitchen heuristic (×1.1–1.5), e.g. wrap-in-cloth extends coriander.
   * NOT a published measurement. Applied ONLY when the user ticks "Applied tip",
   * disclosed in the engine's method string, never automatic. Absent = no multiplier.
   */
  storageTipMultiplier?: number;
}
