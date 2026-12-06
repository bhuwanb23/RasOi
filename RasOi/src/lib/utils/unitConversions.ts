export const gramsToKg = (g: number) => g / 1000;
export const kgToGrams = (kg: number) => Math.round(kg * 1000);
export const litresToMl = (l: number) => Math.round(l * 1000);
export const mlToLitres = (ml: number) => ml / 1000;
/** Best-effort grams parse for free-text quantities. null = unknown — stored as 500 g default, shown as "≈500 g". */
export function parseQuantityToGrams(qty: string): number | null {
  const m = qty.trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|gram|grams|kilo|kilos|l|litre|litres|ml|tbsp|tsp|cup|cups|bunch|bunches|piece|pcs|pc|pinch)?\s*$/);
  if (!m) return null;
  const n = parseFloat(m[1].replace(',', '.'));
  const u = m[2] ?? 'g';
  if (u === 'kg' || u === 'kilo' || u === 'kilos') return Math.round(n * 1000);
  if (u === 'g' || u.startsWith('gram')) return Math.round(n);
  if (u === 'ml') return Math.round(n);           // ≈1 ml ≈ 1 g (water-based)
  if (u === 'l' || u.startsWith('litre')) return Math.round(n * 1000);
  if (u === 'tbsp') return Math.round(n * 15);
  if (u === 'tsp') return Math.round(n * 5);
  if (u === 'cup' || u === 'cups') return Math.round(n * 200);
  return null; // bunch/piece/pinch — unit count, not mass
}
