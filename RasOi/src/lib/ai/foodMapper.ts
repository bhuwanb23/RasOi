/**
 * Phase D.3 — Mirage label → food_items mapping. Spike branch (spike/d1-mirage), UNVERIFIED.
 *
 * Differences from the supplied spec (all deliberate):
 *  - Keyed by SEED SLUG, not numeric ids. The spec's 1..50 ids match the fresh-seed insertion
 *    order today but silently permute on re-seed/recreation/fixtures; slugs are stable. B.4
 *    resolves slugs → rows (name, Tamil search key, ₹/unit, unit) at render time.
 *  - Generic labels observed in in-house testing ('vegetables', 'leaf', 'food', ...) are NOT
 *    in the dictionary — they land in `unmapped`, never in a fabricated item.
 *  - Fuzzy keeps confidence × 0.8; dedup by slug; 'exact' keeps Mirage's confidence.
 *  - The dictionary is a STARTING SCAFFOLD. During the D.1 spike, Mirage's RAW labels per
 *    test image are logged into D1-label-log.csv; mappings are added only for labels that
 *    were actually observed. Never invent a mapping for an unobserved label.
 *  - snakeCase/case-tolerant: labels are lower-cased and trimmed before lookup.
 */
import { FOOD_ITEMS } from '../data/foodItems';
export { extractDates } from './dateParser';

export type MappingMethod = 'exact' | 'alias' | 'fuzzy';

export interface MappedFoodItem {
  foodItemSlug: string;
  name: string;
  confidence: number;      // Mirage-reported, 0..1 — uncalibrated, never user-facing
  mappingMethod: MappingMethod;
}

export interface MapResult {
  mapped: MappedFoodItem[];
  unmapped: string[];
}

const FOOD_BY_SLUG = new Map(FOOD_ITEMS.map((f) => [f.slug, f] as const));

// ── alias dictionary (slug-keyed) ─────────────────────────────────────────────
// Exact labels Mirage is likely to emit → seed slug. Extend ONLY from observed spike output.
const LABEL_TO_SLUG: Record<string, string> = {
  tomato: 'tomato', onion: 'onion', potato: 'potato',
  coriander: 'coriander-leaves', 'coriander leaves': 'coriander-leaves', 'fresh coriander': 'coriander-leaves', dhania: 'coriander-leaves',
  'curry leaves': 'curry-leaves', 'curry leaf': 'curry-leaves',
  'green chilli': 'green-chilli', 'green chili': 'green-chilli', chili: 'green-chilli', chilli: 'green-chilli', 'hot pepper': 'green-chilli',
  eggplant: 'brinjal', brinjal: 'brinjal', aubergine: 'brinjal', baingan: 'brinjal',
  okra: 'okra', 'ladies finger': 'okra', 'lady finger': 'okra', bhindi: 'okra',
  'bottle gourd': 'bottle-gourd', lauki: 'bottle-gourd',
  'snake gourd': 'snake-gourd', 'ridge gourd': 'ridge-gourd',
  carrot: 'carrot', beans: 'french-beans', 'green beans': 'french-beans', 'french beans': 'french-beans',
  cabbage: 'cabbage', cauliflower: 'cauliflower',
  beetroot: 'beetroot', beet: 'beetroot',
  'raw banana': 'raw-banana', plantain: 'raw-banana',
  coconut: 'coconut', ginger: 'ginger', adrak: 'ginger',
  drumstick: 'drumstick', 'drum stick': 'drumstick', moringa: 'drumstick',
  banana: 'banana', mango: 'mango', papaya: 'papaya',
  lemon: 'lemon', lime: 'lemon',
  guava: 'guava', pomegranate: 'pomegranate', apple: 'apple', grapes: 'grapes', grape: 'grapes',
  rice: 'raw-rice', 'rice bag': 'raw-rice', 'raw rice': 'raw-rice',
  'toor dal': 'toor-dal', 'toor dhal': 'toor-dal', dal: 'toor-dal', lentils: 'toor-dal', 'arhar dal': 'toor-dal',
  'urad dal': 'urad-dal', 'moong dal': 'moong-dal',
  milk: 'milk', 'milk packet': 'milk', 'milk carton': 'milk',
  curd: 'curd', yogurt: 'curd', yoghurt: 'curd', dahi: 'curd',
  paneer: 'paneer', 'cottage cheese': 'paneer',
  egg: 'eggs', eggs: 'eggs',
  'wheat flour': 'wheat-flour', atta: 'wheat-flour', flour: 'wheat-flour',
  'idli batter': 'idli-batter', 'batter': 'idli-batter',
  'coconut oil': 'coconut-oil', oil: 'coconut-oil', jaggery: 'jaggery',
  'cooked rice': 'cooked-rice', 'rice plate': 'cooked-rice',
  sambar: 'sambar', rasam: 'rasam',
  curry: 'veg-curry', 'vegetable curry': 'veg-curry', 'veg curry': 'veg-curry',
  chutney: 'chutney', poriyal: 'poriyal', 'stir fry': 'poriyal', 'vegetable fry': 'poriyal',
  'dal curry': 'dal-paruppu', paruppu: 'dal-paruppu', 'paruppu curry': 'dal-paruppu',
  idli: 'idli-leftover', 'dosa batter': 'dosa-batter', dosa: 'dosa-batter',
  chapati: 'chapati-leftover', chapatti: 'chapati-leftover', roti: 'chapati-leftover',
  // Deliberately unmapped (generic observations): vegetables, food, leaf, green, plant, fruit
};

const norm = (s: string) => s.toLowerCase().replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
const KEYS = Object.keys(LABEL_TO_SLUG).map((k) => [norm(k), LABEL_TO_SLUG[k]] as const);

function resolveSlug(label: string): { slug: string; method: MappingMethod } | null {
  const n = norm(label);
  const exact = LABEL_TO_SLUG[n];
  if (exact) {
    // 'alias' = synonym of the seed item; 'exact' = the seed's own display label, normalized
    const seedNameNormalized = norm(FOOD_BY_SLUG.get(exact)?.name ?? '');
    return { slug: exact, method: seedNameNormalized === n ? 'exact' : 'alias' };
  }
  // fuzzy: the LABEL contains a known alias (e.g. 'fresh coriander leaves' ⊃ 'coriander leaves').
  // The reverse direction (alias contains label) was rejected — it produced 'leaf' → 'curry leaves'.
  // Short aliases are skipped to avoid false friends; confidence × 0.8 signals the guess.
  for (const [alias, slug] of KEYS) {
    if (alias.length < 4) continue;
    if (n.includes(alias)) return { slug, method: 'fuzzy' };
  }
  return null;
}

/**
 * Map raw Mirage objects to seed rows. Unresolvable or -1-style generics go to `unmapped`.
 * Each seed item appears at most once (dedup by slug; first occurrence wins).
 */
export function mapToFoodItems(detectedObjects: Array<{ label: string; confidence: number }>): MapResult {
  const mapped: MappedFoodItem[] = [];
  const unmapped: string[] = [];
  const usedSlugs = new Set<string>();

  for (const obj of detectedObjects) {
    const label = typeof obj?.label === 'string' ? obj.label : '';
    const n = norm(label);
    if (!n) continue;
    const hit = resolveSlug(n);
    if (!hit) {
      unmapped.push(n);
      continue;
    }
    if (usedSlugs.has(hit.slug)) continue; // dedup — Mirage over-reports (e.g. many "leaf"s)
    const seed = FOOD_BY_SLUG.get(hit.slug);
    if (!seed) {
      unmapped.push(n); // dictionary drift — fail safe, never invent
      continue;
    }
    const base = typeof obj.confidence === 'number' && isFinite(obj.confidence) ? obj.confidence : 0.5;
    mapped.push({
      foodItemSlug: hit.slug,
      name: seed.name,
      confidence: hit.method === 'fuzzy' ? base * 0.8 : base,
      mappingMethod: hit.method,
    });
    usedSlugs.add(hit.slug);
  }
  return { mapped, unmapped };
}

/**
 * D.5 — suggestions for UNCERTAIN rows (mappingMethod !== 'exact', or exact with near-zero
 * confidence). Category-unaware by necessity (the mapper only knows the raw label):
 * rank seed items by shared ≥4-char word tokens with the label; cap 3; empty when nothing
 * resembles it (the UI always shows "None of these → type it" as the escape hatch).
 */
export function getSuggestionsForUncertain(label: string, limit = 3): string[] {
  const tokens = norm(label).split(' ').filter((t) => t.length >= 4);
  if (tokens.length === 0) return [];
  const scored: Array<{ name: string; score: number }> = [];
  for (const f of FOOD_ITEMS) {
    const n = norm(f.name);
    const slug = norm(f.slug.replace(/-/g, ' '));
    let score = 0;
    for (const t of tokens) {
      if (n.includes(t) || slug.includes(t)) score += 1;
    }
    if (score > 0) scored.push({ name: f.name, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.name);
}
