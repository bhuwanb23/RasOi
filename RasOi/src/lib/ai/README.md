# src/lib/ai/ — deliberately empty

Phase D of the execution plan is **spike-gated and optional**. No Mirage/Cactus code ships in the demo path:

- In-house Mirage test (4 Dec 2026): OCR → "super"; produce → "leaf"/generic "vegetables"; ~2.4–3.3 s/image on generic CPU.
- Tier-1 demo recognition = quick-add (type → fuzzy match) + confirm screen. Camera only if a half-day spike on the demo phone hits ≥80% top-1 on our own controlled 60-item set — otherwise never.
- Gemini: no key in the repo, not in the demo path. Post-hackathon user-keyed experiment only, labelled "experimental".

**Status 6 Dec 2026 (branch `spike/d1-mirage`, NEVER merged for the demo):** with the user's explicit 6 Dec order, the spike-branch code for D.1/D.2/D.3 exists here —
`mirageService.ts` (local-path `CactusLM` loading; RN registry CANNOT serve Mirage; 128×128 SDK image resize is a known quality risk; `--legacy-peer-deps` forced nitro-modules 0.37.2 vs cactus's ^0.33.9 requirement),
`mirageParse.ts` (pure output parser), `foodMapper.ts` (slug-keyed dictionary; exact/alias/fuzzy; fuzzy ×0.8), `captureAndAnalyze.ts` (capture→analyze pipeline; ocrDates empty — D.4 unsupplied).
Pure logic is execution-tested via `npm run verify:phase-d` (ALL GREEN). NONE of this is verified on a device: no dev build exists, no image has ever been analyzed by this code path, and Mirage quality is unproven. `CAMERA_AVAILABLE=false` on master; merging anything here into the demo path requires all six gates + explicit user OK.
`geminiService.ts` unchanged — optional, never in the demo flow.
