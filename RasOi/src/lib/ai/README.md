# src/lib/ai/ — deliberately empty

Phase D of the execution plan is **spike-gated and optional**. No Mirage/Cactus code ships in the demo path:

- In-house Mirage test (4 Dec 2026): OCR → "super"; produce → "leaf"/generic "vegetables"; ~2.4–3.3 s/image on generic CPU.
- Tier-1 demo recognition = quick-add (type → fuzzy match) + confirm screen. Camera only if a half-day spike on the demo phone hits ≥80% top-1 on our own controlled 60-item set — otherwise never.
- Gemini: no key in the repo, not in the demo path. Post-hackathon user-keyed experiment only, labelled "experimental".

**Status 6 Dec 2026 (branch `spike/d1-mirage`, NEVER merged for the demo):** with the user's explicit 6 Dec order, the spike-branch code for D.1/D.2/D.3 exists here —
`mirageService.ts` (local-path `CactusLM` loading; RN registry CANNOT serve Mirage; 128×128 SDK image resize is a known quality risk; `--legacy-peer-deps` forced nitro-modules 0.37.2 vs cactus's ^0.33.9 requirement),
`mirageParse.ts` (pure output parser), `foodMapper.ts` (slug-keyed dictionary; exact/alias/fuzzy; fuzzy ×0.8), `captureAndAnalyze.ts` (capture→analyze pipeline; ocrDates usually empty — D.4 parser exists), `dateParser.ts` (D.4 OCR→ISO dates; inert — NO UI; builds only if the spike re-test shows real-package OCR ≥ 3/5).
**D.6/D.7 (6 Dec, branch):** `aiConfig.ts` (feature flags — ALL default false: mirage/gemini/ocr), `geminiParse.ts` (pure prompt/parse/fallback extraction), `geminiService.ts` (rewritten wrapper: 1 call/5 min + ≤3/session + ≤10/day client-side caps via MMKV; 24 h SQLite cache `ai_recipe_cache` (schema v6; additive); network NEVER on screen load — only on explicit B.7 tap; failures → curated fallback, mandatory), `ai_recipe_cache` migration v6. B.7 AI card renders ONLY when `isGeminiEnabled()` (false) — demo and default builds show exactly the 30 curated recipes. B.3 camera renders only when `isMirageEnabled()` (default Type-to-Add, unchanged). B.12 Settings shows the experimental Mirage copy only when flagged on. Gemini in the Devpost story goes under "What's Next"/"Experimental", never "What It Does". No key in the repo; `.env` git-ignored; bundle-key extractability disclosed.
Pure logic is execution-tested via `npm run verify:phase-d` (ALL GREEN — D.1/D.3/D.4/D.5/D.6-flag+parser assertions); `verify:phase-c` ALL GREEN (incl. ai_recipe_cache DDL roundtrip). NONE of this is verified on a device: no dev build exists, no image has ever been analyzed by this code path, and Mirage quality is unproven. All AI flags default false on master (Tier 1 product); gating is now `isMirageEnabled()` via `aiConfig.ts` — activating Tier 2 requires all six gates + explicit user OK.
`geminiService.ts` — optional, flag-gated OFF, never in the demo flow.
