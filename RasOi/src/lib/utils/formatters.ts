/**
 * E.8 display formatters — small-magnitude display precision (spec: "CO₂e Display Precision"
 * / "₹ Display Precision"). Shared so every screen renders the same rule.
 *
 * CO₂e: values near zero are exactly where the ESTIMATE matters most (a 100 g coriander
 * at 0.40 kg CO₂e/kg = 0.04 kg). Rounding those to "0.0" would hide the actual number —
 * which is why 0 < v < 0.1 keeps two decimals.
 *
 * ₹: never invent precision below ₹1 — a stored value of ₹0.4 renders "<1" with the
 * (est.) suffix the call sites already append. Lakh scaling mirrors the lakh-crore
 * reality of Indian numerals; it does not add precision we don't have.
 */
export function formatCO2e(value: number): string {
  if (value === 0) return '0.0';
  if (value < 0.1) return value.toFixed(2);   // "0.04"
  if (value < 10) return value.toFixed(1);     // "0.8"
  return Math.round(value).toString();          // "109"
}

export function formatRupees(value: number): string {
  if (value === 0) return '0';
  if (value < 1) return '<1';                    // don't show ₹0.20
  if (value < 100) return Math.round(value).toString();  // "2", "45"
  if (value < 10000) return Math.round(value).toLocaleString('en-IN');  // "1,234"
  return `${(value / 100000).toFixed(1)} lakh`;  // scaling display
}
