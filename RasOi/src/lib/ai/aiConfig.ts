/**
 * D.6/D.7 — AI FEATURE FLAGS. The master switch for Tier 2.
 *
 * DEFAULT: ALL OFF. Tier 1 (Type-to-Add + 30 curated recipes) is the product.
 * Flags flip to true ONLY on the build that has earned them:
 *  - mirageEnabled → true only after the on-device spike passes on the demo phone
 *    (accuracy ≥ 80% AND real-package OCR ≥ 3/5). Flipping it activates the camera tab.
 *  - geminiEnabled → true only after an API key is configured (git-ignored .env →
 *    app.config.ts extra.geminiApiKey) AND a live generation has been verified once.
 *  - ocrEnabled    → true only after the D.4 real-package OCR re-test passes.
 *
 * Flipping here is a deliberate, reviewable, one-line-per-flag source change —
 * not an env var, not remote-config, not a toggle in the shipping UI.
 * There is intentionally NO persistence: a reinstalled/fresh build starts Tier 1.
 *
 * These flags are READ by the screens that gate Tier 2 UI:
 *  - B.3 Scan tab        → isMirageEnabled()   (false ⇒ Type-to-Add variant)
 *  - B.7 Cook Tonight    → isGeminiEnabled()   (false ⇒ AI card hidden entirely)
 *  - B.12 Settings       → isMirageEnabled()   (false ⇒ "no AI vision in this build" copy)
 *  - B.4 Scan Results    → isOCREnabled()      (false ⇒ no OCR-date display, ever)
 */

interface AIConfig {
  mirageEnabled: boolean;
  geminiEnabled: boolean;
  ocrEnabled: boolean;
}

// Default: everything off. Tier 1 is the product.
const AI_CONFIG: AIConfig = {
  mirageEnabled: false,
  geminiEnabled: false,
  ocrEnabled: false,
};

export function isMirageEnabled(): boolean { return AI_CONFIG.mirageEnabled; }
export function isGeminiEnabled(): boolean { return AI_CONFIG.geminiEnabled; }
export function isOCREnabled(): boolean { return AI_CONFIG.ocrEnabled; }

/** Called only when the D.1 spike passes on-device. Never from the shipping UI. */
export function enableMirage(): void { AI_CONFIG.mirageEnabled = true; }
/** Called only after a Gemini API key is configured AND verified once. */
export function enableGemini(): void { AI_CONFIG.geminiEnabled = true; }
/** Called only if the D.4 real-package OCR re-test passes. */
export function enableOCR(): void { AI_CONFIG.ocrEnabled = true; }

/** Verification/reset hook for the spike harness. Never called in app code. */
export function resetAIConfigForTests(): void {
  AI_CONFIG.mirageEnabled = false;
  AI_CONFIG.geminiEnabled = false;
  AI_CONFIG.ocrEnabled = false;
}
