export const APP_NAME = 'RasOi'; // Working title — name undecided ("Rasoi Rani" collision under review)
export const APP_TAGLINE = 'Cook it before it spoils.';

/** Binding honesty labels — reuse verbatim; never paraphrase into "savings"/"safe". */
export const LABEL_VALUE_USED = 'value of food cooked from stock (est.)';
export const LABEL_CO2E_SCENARIO = 'estimated CO₂e avoided — scenario, not measured';
export const LABEL_ITEMS_USED = 'items used';
export const LABEL_NOT_SAFETY_TOOL =
  'Not a food-safety tool. Shelf-life values are estimates. When in doubt, discard. FSSAI use-by dates outrank this app.';
export const LABEL_OFFLINE_OK = 'Works offline — nothing leaves this phone.';
export const CURRENCY = '₹';

/** E.4 — the 50 seed name_tamil strings are UNREVIEWED (no Tamil speaker has signed off).
 *  Hidden from the UI until this is flipped. Keep searching by Tamil text (harmless).
 *  Flip to true ONLY after a Tamil speaker reviews all 50 names (Madurai register).
 *  The name_tamil column and seed data stay regardless — restoring is one line. */
export const TAMIL_NAMES_VERIFIED = false;

/** Days on shelf below which an item is "use soon" (yellow) / past estimate (red). */
export const WARN_DAYS = 4;
