/**
 * Tier-1 seed: 50 items (20 vegetables · 8 fruits · 12 staples · 10 cooked).
 * Supplied by the user 6 Dec 2026 — names, Tamil, shelf-life, prices adopted from that spec.
 *
 * HONESTY CORRECTIONS IN THIS FILE (withdrawn/unverified values NOT shipped):
 *  - Rices: verified 4.45 kg CO₂e/kg (Poore & Nemecek via OWID). The spec's "3.55" is WITHDRAWN.
 *  - Other vegetables: 0.53 (verified). The spec's "0.47" is WITHDRAWN.
 *  - Grapes: 1.53 (Berries & grapes, verified). The spec's "1.05" is WITHDRAWN for grapes.
 *  - Herbs/Spices "0.40 (Estimated)", Eggs "4.67", Paneer "23.85", Citrus "0.39",
 *    Cane sugar/Jaggery "3.20", Coconut oil "3.00", Groundnuts "3.23", Sambar/Rasam/etc. composites:
 *    NONE are in the checked OWID extract → co2ePerKg: null → excluded from tallies, never cited.
 *  - Cooked dishes: cooked-mass basis not in the extract → null (excluded), noted per row.
 *  - No seasonal multipliers exist anywhere — see README. Storage tips are practical text only.
 *  - Prices: user's estimate figures retained (₹/unit, 2026, mid-range Indian retail — not live).
 *    NOT Madurai-specific; location is undecided (open decision). Re-baseline when chosen.
 *  - Tamil names: as supplied in the user's spec; NOT independently verified — spot-check before demo.
 *  - Shelf life: spec's conservative counter/fridge estimates; FSSAI use-by outranks everything.
 *  - Freezer days deliberately unset (spec didn't supply; adding them = inventing).
 */
import type { FoodItem } from '../../types/food';

const item = (i: FoodItem): FoodItem => i;

export const FOOD_ITEMS: FoodItem[] = [
  // ── Vegetables (20) ──────────────────────────────────────────────
  item({ slug: 'tomato', name: 'Tomato', nameTamil: 'தக்காளி', category: 'vegetable', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 10, shelfLifeFreezerDays: null, co2ePerKg: 2.09, co2eCategory: 'tomatoes' }),
  item({ slug: 'onion', name: 'Onion', nameTamil: 'வெங்காயம்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 35, shelfLifeCounterDays: 30, shelfLifeFridgeDays: 60, shelfLifeFreezerDays: null, co2ePerKg: 0.5, co2eCategory: 'onions_leeks' }),
  item({ slug: 'potato', name: 'Potato', nameTamil: 'உருளைக்கிழங்கு', category: 'vegetable', unit: 'kg', pricePerUnitInr: 30, shelfLifeCounterDays: 21, shelfLifeFridgeDays: 60, shelfLifeFreezerDays: null, co2ePerKg: 0.46, co2eCategory: 'potatoes' }),
  item({ slug: 'coriander-leaves', name: 'Coriander', nameTamil: 'கொத்தமல்லி', category: 'spice', unit: 'kg', pricePerUnitInr: 20, shelfLifeCounterDays: 1, shelfLifeFridgeDays: 4, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'no Herbs category in checked extract; excluded' }),
  item({ slug: 'curry-leaves', name: 'Curry leaves', nameTamil: 'கறிவேப்பிலை', category: 'spice', unit: 'kg', pricePerUnitInr: 10, shelfLifeCounterDays: 1, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'no Herbs category in checked extract; excluded' }),
  item({ slug: 'green-chilli', name: 'Green chili', nameTamil: 'பச்சை மிளகாய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 60, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 14, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables', co2eNote: 'mapped to verified Other vegetables (0.53); spec-only 0.47 withdrawn' }),
  item({ slug: 'drumstick', name: 'Drumstick', nameTamil: 'முருங்கைக்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 50, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'brinjal', name: 'Brinjal', nameTamil: 'கத்தரிக்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'okra', name: 'Ladies finger (okra)', nameTamil: 'வெண்டைக்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 45, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 5, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'bottle-gourd', name: 'Bottle gourd', nameTamil: 'சுரைக்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 30, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 10, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'snake-gourd', name: 'Snake gourd', nameTamil: 'புடலங்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 35, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'ridge-gourd', name: 'Ridge gourd', nameTamil: 'பீர்க்கங்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 5, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'carrot', name: 'Carrot', nameTamil: 'கேரட்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 50, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 21, shelfLifeFreezerDays: null, co2ePerKg: 0.43, co2eCategory: 'root_vegetables' }),
  item({ slug: 'french-beans', name: 'Beans', nameTamil: 'பீன்ஸ்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 60, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'cabbage', name: 'Cabbage', nameTamil: 'முட்டைகோஸ்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 25, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 14, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'cauliflower', name: 'Cauliflower', nameTamil: 'காலிஃபிளவர்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.53, co2eCategory: 'other_vegetables' }),
  item({ slug: 'beetroot', name: 'Beetroot', nameTamil: 'பீட்ரூட்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 35, shelfLifeCounterDays: 5, shelfLifeFridgeDays: 21, shelfLifeFreezerDays: null, co2ePerKg: 0.43, co2eCategory: 'root_vegetables' }),
  item({ slug: 'raw-banana', name: 'Raw banana', nameTamil: 'வாழைக்காய்', category: 'vegetable', unit: 'kg', pricePerUnitInr: 30, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.86, co2eCategory: 'bananas' }),
  item({ slug: 'coconut', name: 'Coconut (broken)', nameTamil: 'தேங்காய்', category: 'condiment', unit: 'piece', pricePerUnitInr: 15, shelfLifeCounterDays: 1, shelfLifeFridgeDays: 5, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'coconut not in checked extract; excluded' }),
  item({ slug: 'ginger', name: 'Ginger', nameTamil: 'இஞ்சி', category: 'spice', unit: 'kg', pricePerUnitInr: 100, shelfLifeCounterDays: 7, shelfLifeFridgeDays: 30, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'no compatible factor in checked extract; excluded' }),
  // ── Fruits (8) ───────────────────────────────────────────────────
  item({ slug: 'banana', name: 'Banana', nameTamil: 'வாழைப்பழம்', category: 'fruit', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 0.86, co2eCategory: 'bananas' }),
  item({ slug: 'mango', name: 'Mango', nameTamil: 'மாம்பழம்', category: 'fruit', unit: 'kg', pricePerUnitInr: 80, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 1.05, co2eCategory: 'other_fruit' }),
  item({ slug: 'papaya', name: 'Papaya', nameTamil: 'பப்பாளி', category: 'fruit', unit: 'kg', pricePerUnitInr: 30, shelfLifeCounterDays: 3, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 1.05, co2eCategory: 'other_fruit' }),
  item({ slug: 'lemon', name: 'Lemon / lime', nameTamil: 'எலுமிச்சை', category: 'condiment', unit: 'kg', pricePerUnitInr: 80, shelfLifeCounterDays: 7, shelfLifeFridgeDays: 21, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'citrus not in checked extract; excluded' }),
  item({ slug: 'guava', name: 'Guava', nameTamil: 'கொய்யா', category: 'fruit', unit: 'kg', pricePerUnitInr: 50, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 5, shelfLifeFreezerDays: null, co2ePerKg: 1.05, co2eCategory: 'other_fruit' }),
  item({ slug: 'pomegranate', name: 'Pomegranate', nameTamil: 'மாதுளை', category: 'fruit', unit: 'kg', pricePerUnitInr: 120, shelfLifeCounterDays: 5, shelfLifeFridgeDays: 14, shelfLifeFreezerDays: null, co2ePerKg: 1.05, co2eCategory: 'other_fruit' }),
  item({ slug: 'apple', name: 'Apple', nameTamil: 'ஆப்பிள்', category: 'fruit', unit: 'kg', pricePerUnitInr: 150, shelfLifeCounterDays: 5, shelfLifeFridgeDays: 21, shelfLifeFreezerDays: null, co2ePerKg: 0.43, co2eCategory: 'apples' }),
  item({ slug: 'grapes', name: 'Grapes', nameTamil: 'திராட்சை', category: 'fruit', unit: 'kg', pricePerUnitInr: 80, shelfLifeCounterDays: 2, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 1.53, co2eCategory: 'berries_grapes', co2eNote: 'Berries & grapes (1.53, verified); spec 1.05 withdrawn' }),
  // ── Staples (12) ─────────────────────────────────────────────────
  item({ slug: 'raw-rice', name: 'Rice (raw)', nameTamil: 'அரிசி', category: 'staple', unit: 'kg', pricePerUnitInr: 45, shelfLifeCounterDays: 180, shelfLifeFridgeDays: 365, shelfLifeFreezerDays: null, co2ePerKg: 4.45, co2eCategory: 'rice', co2eNote: 'verified 4.45; spec 3.55 withdrawn' }),
  item({ slug: 'toor-dal', name: 'Toor dal', nameTamil: 'துவரம் பருப்பு', category: 'staple', unit: 'kg', pricePerUnitInr: 120, shelfLifeCounterDays: 180, shelfLifeFridgeDays: 365, shelfLifeFreezerDays: null, co2ePerKg: 1.79, co2eCategory: 'other_pulses' }),
  item({ slug: 'urad-dal', name: 'Urad dal', nameTamil: 'உளுந்து', category: 'staple', unit: 'kg', pricePerUnitInr: 130, shelfLifeCounterDays: 180, shelfLifeFridgeDays: 365, shelfLifeFreezerDays: null, co2ePerKg: 1.79, co2eCategory: 'other_pulses' }),
  item({ slug: 'moong-dal', name: 'Moong dal', nameTamil: 'பாசிப்பருப்பு', category: 'staple', unit: 'kg', pricePerUnitInr: 110, shelfLifeCounterDays: 180, shelfLifeFridgeDays: 365, shelfLifeFreezerDays: null, co2ePerKg: 1.79, co2eCategory: 'other_pulses' }),
  item({ slug: 'milk', name: 'Milk', nameTamil: 'பால்', category: 'dairy', unit: 'L', pricePerUnitInr: 50, shelfLifeCounterDays: 0.5, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: 3.15, co2eCategory: 'milk' }),
  item({ slug: 'curd', name: 'Curd / yogurt', nameTamil: 'தயிர்', category: 'dairy', unit: 'kg', pricePerUnitInr: 60, shelfLifeCounterDays: 0.5, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: 3.15, co2eCategory: 'milk', co2eNote: 'fermented milk; closest compatible verified category' }),
  item({ slug: 'paneer', name: 'Paneer', nameTamil: 'பன்னீர்', category: 'dairy', unit: 'kg', pricePerUnitInr: 300, shelfLifeCounterDays: 0.5, shelfLifeFridgeDays: 7, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'paneer/cheese not in checked extract; excluded' }),
  item({ slug: 'eggs', name: 'Eggs', nameTamil: 'முட்டை', category: 'protein', unit: 'piece', pricePerUnitInr: 7, shelfLifeCounterDays: 7, shelfLifeFridgeDays: 28, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'eggs not in checked extract; excluded' }),
  item({ slug: 'wheat-flour', name: 'Wheat flour', nameTamil: 'கோதுமை மாவு', category: 'staple', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 90, shelfLifeFridgeDays: 180, shelfLifeFreezerDays: null, co2ePerKg: 1.57, co2eCategory: 'wheat_rye' }),
  item({ slug: 'idli-batter', name: 'Idli batter', nameTamil: 'இட்லி மாவு', category: 'staple', unit: 'kg', pricePerUnitInr: 60, shelfLifeCounterDays: 0.5, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'rice+urad blend; no blend factor in extract — excluded' }),
  item({ slug: 'coconut-oil', name: 'Coconut oil', nameTamil: 'தேங்காய் எண்ணெய்', category: 'staple', unit: 'kg', pricePerUnitInr: 200, shelfLifeCounterDays: 180, shelfLifeFridgeDays: 365, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'oils not in checked extract; excluded (spec 3.00 unverified)' }),
  item({ slug: 'jaggery', name: 'Jaggery', nameTamil: 'வெல்லம்', category: 'staple', unit: 'kg', pricePerUnitInr: 80, shelfLifeCounterDays: 90, shelfLifeFridgeDays: 180, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'cane sugar not in checked extract; excluded (spec 3.20 unverified)' }),
  // ── Cooked dishes (10) — cooked-mass basis excluded from CO₂e ─────
  item({ slug: 'cooked-rice', name: 'Cooked rice', nameTamil: 'சாதம்', category: 'cooked', unit: 'kg', pricePerUnitInr: 45, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'cooked mass basis not in checked extract; excluded' }),
  item({ slug: 'sambar', name: 'Sambar', nameTamil: 'சாம்பார்', category: 'cooked', unit: 'kg', pricePerUnitInr: 60, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'composite; not in checked extract; excluded' }),
  item({ slug: 'rasam', name: 'Rasam', nameTamil: 'ரசம்', category: 'cooked', unit: 'kg', pricePerUnitInr: 30, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 2, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'composite; not in checked extract; excluded' }),
  item({ slug: 'veg-curry', name: 'Vegetable curry', nameTamil: 'காய்கறி குழம்பு', category: 'cooked', unit: 'kg', pricePerUnitInr: 70, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'composite; not in checked extract; excluded' }),
  item({ slug: 'chutney', name: 'Chutney', nameTamil: 'சட்னி', category: 'cooked', unit: 'kg', pricePerUnitInr: 40, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'composite; not in checked extract; excluded' }),
  item({ slug: 'poriyal', name: 'Poriyal / stir-fry', nameTamil: 'பொரியல்', category: 'cooked', unit: 'kg', pricePerUnitInr: 50, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'composite; not in checked extract; excluded' }),
  item({ slug: 'dal-paruppu', name: 'Dal / paruppu (cooked)', nameTamil: 'பருப்பு', category: 'cooked', unit: 'kg', pricePerUnitInr: 80, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'cooked mass basis not in checked extract; excluded' }),
  item({ slug: 'idli-leftover', name: 'Idli (leftover)', nameTamil: 'இட்லி', category: 'cooked', unit: 'piece', pricePerUnitInr: 40, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 2, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'composite; not in checked extract; excluded' }),
  item({ slug: 'dosa-batter', name: 'Dosa batter (used)', nameTamil: 'தோசை மாவு', category: 'cooked', unit: 'kg', pricePerUnitInr: 60, shelfLifeCounterDays: 0.3, shelfLifeFridgeDays: 2, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'blend; not in checked extract; excluded' }),
  item({ slug: 'chapati-leftover', name: 'Chapati (leftover)', nameTamil: 'சப்பாத்தி', category: 'cooked', unit: 'piece', pricePerUnitInr: 50, shelfLifeCounterDays: 0.5, shelfLifeFridgeDays: 3, shelfLifeFreezerDays: null, co2ePerKg: null, co2eCategory: null, co2eNote: 'cooked mass basis not in checked extract; excluded' }),
];
export const FOOD_ITEM_COUNT = FOOD_ITEMS.length; // 50
export const FOOD_BY_ID: Record<string, FoodItem> = Object.fromEntries(FOOD_ITEMS.map((i) => [i.slug, i]));
