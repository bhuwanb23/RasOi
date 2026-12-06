# src/lib/ai/ — deliberately empty

Phase D of the execution plan is **spike-gated and optional**. No Mirage/Cactus code ships in the demo path:

- In-house Mirage test (4 Dec 2026): OCR → "super"; produce → "leaf"/generic "vegetables"; ~2.4–3.3 s/image on generic CPU.
- Tier-1 demo recognition = quick-add (type → fuzzy match) + confirm screen. Camera only if a half-day spike on the demo phone hits ≥80% top-1 on our own controlled 60-item set — otherwise never.
- Gemini: no key in the repo, not in the demo path. Post-hackathon user-keyed experiment only, labelled "experimental".

Files (`mirageService.ts`, `geminiService.ts`, `foodMapper.ts`) appear here only if the spike passes or the user explicitly authorizes.
