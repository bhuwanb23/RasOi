# Phase B.13/B.14 audit — Empty & Error states (6 Dec 2026)

**Why this file exists.** The B.9–B.14 spec was supplied in-chat; its condensed handoff lost the verbatim B.13 table rows. The rows below were therefore **reconstructed against the stated rules** (zero guilt · zero exclamation in body copy · ≤ 2 lines · possibility framing · every state has a way forward), then verified against the code — not quoted from the spec. If the spec’s exact row wording is re-supplied, reconcile against this file.

## B.13 — Empty states (10 sites, all wired)

| # | Screen / state | File | Copy (title — body) | Way forward |
|---|---|---|---|---|
| 1 | Home — nothing expiring | `(tabs)/index.tsx` | 🎉 Nothing expiring soon — Your kitchen is in good shape. Add items when you bring groceries home. | Add Items → (manual-add) |
| 2 | Inventory — none in view / no search match | `(tabs)/inventory.tsx` | 📦 Nothing here — query-aware line, or “Nothing in this view yet — try All.” | Add Items → (manual-add) |
| 3 | Scan results — nothing detected/queued | `scan-results.tsx` | 🧺 Nothing to review — Typing what you have always works. | **Type items instead →** (manual-add) |
| 4 | Recipe detail — bad id | `recipe/[id].tsx` | 👨‍🍳 Recipe not found — That recipe is not in our list. | All recipes (suggestions) |
| 5 | Recipe suggestions — no matches (unreachable in shell; 3 SHELL_RECIPES always present) | `recipe/suggestions.tsx` | 🍳 No matching recipes yet — Add some items and we'll suggest what to cook. | Add Items → (manual-add) |
| 6 | Manual add — no search match | `manual-add.tsx` | Nothing matches “<q>”. More items are coming soon. (inline, bodySmall) | 50-item seed footers + clearing the query |
| 7 | Impact — nothing tracked yet (hidden in shell; renders when both totals are 0) | `(tabs)/impact.tsx` | 🌱 Nothing tracked yet — Your impact will grow one logged item at a time. | Add Items → (manual-add) |
| 8 | Weekly summary — nothing logged (hidden in shell; renders when tracked = 0) | `weekly-summary.tsx` | 🗓️ Nothing logged yet — This week is a blank page. Even one is a start. | Add Items → (manual-add) |
| 9 | App-wide crash / DB failure | `components/common/ErrorFallback.tsx` via root `ErrorBoundary` in `_layout.tsx` | ⚠️ Something went wrong — Items are safe; display problem, not data loss. | Try again (router retry) |
| 10 | Scan tab — camera dead/unavailable | `(tabs)/scan.tsx` (Variant B fallback) | 📷 Camera unavailable — Typing always works instead. | Type items instead → (manual-add) |

Rules conformance (all rows): no guilt words ("failed/wasted/missed" absent), no exclamation marks in body copy, ≤ 2-line bodies, every state ≥ 1 action, no disabled buttons (`EmptyState` renders no button when `actionLabel` is absent).

## B.14 — Error states (5 variants)

| # | Variant | Wired where | Working alternative |
|---|---|---|---|
| 1 | Camera permission denied | `components/scan/CameraVariant.tsx` (Phase D only; `CAMERA_AVAILABLE=false`) | “Open Settings” + **“Type items instead →”** (manual-add) |
| 2 | Scan completes with nothing / camera API throws | `(tabs)/scan.tsx` try/catch → Variant B; `scan-results.tsx` zero-items EmptyState | **Type items instead →** (manual-add) |
| 3 | Gemini unavailable | A.9 automatic fallback to the 30 curated recipes (no UI dependency); Phase-D AI card snackbar says generation connects in Phase D | 30 curated recipes, always visible, offline |
| 4 | Database/render failure | NEW: root `ErrorBoundary` export in `src/app/_layout.tsx` → `ErrorFallback` (generic copy, retry) | Try again (Expo Router retry); tab bar persists |
| 5 | ~~Mirage model-load failure~~ **REMOVED** | Project rejected Mirage 4 Dec 2026 (OCR failure, no Indic support, never in build). Nearest honest analog = variant 2; copy never names Mirage | Type items instead → |

Universal alternative present in every variant: **Type items instead →** manual-add (or its retry/curated equivalent where typing is not the point of the screen).

## Explicit spec corrections this pass (see decision-log “latest, 13”)

1. B.10/B.11 pre-existing dashboard infra (`ImpactCounter`, `ScenarioCO2Card`, `StreakIndicator`, `WeeklyChart`, `useImpactStats`) removed; replaced by spec-ordered SHELL DATA (THIS WEEK / ALL TIME / WEEKLY TALLY / HOW WE CALCULATE; rolling 7-day "Active days", no streak mechanics). `WeeklyChart` was a bar chart — banned for this screen; `StreakIndicator` loss-aversion mechanics removed.
2. B.9 OutcomeLogger **rewritten** (the in-repo one was an unused single-row button group, never imported anywhere; zero call sites existed).
3. B.12 spec contained banned content — fixed inline: Madurai climate multipliers disclosed → removed (withdrawn, unsourced); “Madurai retail averages” → Indian retail estimates (Dec 2026); Mirage attribution + Apache-2.0 → removed with in-house rejection text; “github.com/[your-username]/rasoi” placeholder → removed; “Madurai, Tamil Nadu” → removed (location undecided).
4. Stack headers duplicated in-screen Appbars on 5 screens → all in-screen Appbar screens now `headerShown: false`.
5. B.14 Error 5 (Mirage) removed per the 4 Dec rejection — a variant that can never fire must not ship.
6. B.10 impact CO₂e shown as a range only; B.11 tossed rows grey (#757575/#616161), never red; B.12 switches tinted #2E7D32; ரசோய் About line keeps no Tamil claim pending human review (lands in README/decision-log, not the app).
