/**
 * CO₂e factors — kg CO₂e per kg of product.
 * Source: Poore & Nemecek (2018) via Our World in Data, grapher "ghg-per-kg-poore"
 * (global means, ref. year 2010). OWID's processing is CC BY; original licensing must be
 * checked before reuse. Zenodo CSV mirror used for verification: records/14916809.
 *
 * ONLY values verified against that CSV ship. The user's 6 Dec factor table was
 * WITHDRAWN/CORRECTED in place:
 *   Rice 3.55 → 4.45 · Other vegetables 0.47 → 0.53 · Grapes → 1.53 (Berries & grapes)
 *   Herbs/Spices 0.40 "Estimated" · Eggs 4.67 · Paneer 23.85 · Citrus 0.39 ·
 *   Cane sugar/Jaggery 3.20 · Groundnuts 3.23 · Coconut oil 3.00 — NOT in the checked
 *   extract → EXCLUDED entirely (null in data; absent here).
 *   Cheese 23.85 was in the spec but not in the fetched extract — excluded until verified.
 * Cooked-dish composite factors (sambar 1.80, rasam 1.00, chutney 0.80, …) never shipped — invented.
 */
export const CO2E_FACTORS: Record<string, number> = {
  apples: 0.43,
  bananas: 0.86,
  barley: 1.18,
  berries_grapes: 1.53,
  maize: 1.70,
  milk: 3.15,
  nuts: 0.43,
  oatmeal: 2.48,
  onions_leeks: 0.50,
  other_fruit: 1.05,
  other_pulses: 1.79,
  other_vegetables: 0.53,
  peas: 0.98,
  potatoes: 0.46,
  poultry: 9.87,
  rice: 4.45,
  root_vegetables: 0.43,
  soy_milk: 0.98,
  tofu: 3.16,
  tomatoes: 2.09,
  wheat_rye: 1.57,
  beet_sugar: 1.81,
} as const;
export const CO2E_SOURCE = 'Poore & Nemecek 2018 via Our World in Data (CC BY); ref. 2010; global means; not India-specific; original licensing to be checked before reuse; missing categories are EXCLUDED, never estimated';
