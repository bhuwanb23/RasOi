# TODO — Green Shift Hacks

**Deadline in supplied event notes:** 10 Dec 2026, 5:00 p.m. EST = 11 Dec, 3:30 a.m. IST  
**Earlier internal target:** 9 Dec 2026, 5:00 p.m. EST  
**Current phase:** **Ideate — concept synthesized, awaiting review.** Empathize and Define were accepted by the user on 4 December 2026. Prototype, build and submission are not authorized.

## Empathize — accepted 4 Dec 2026

### Desk research completed
- [x] Organize the supplied hackathon and Empathize material in documents and subfolders.
- [x] Research and document all eight requested topics: [index](../docs/00-index.md#research-8-agent-tasks).
- [x] Check existing prevention and rescue participants: both categories are occupied, including AI cooking-companion competitors.
- [x] Source-check key claims and distinguish study results, vendor claims and hypotheses: [synthesis](../research/00-synthesis.md).
- [x] User reviewed the research and accepted Empathize on 4 December 2026.

### Discovery still outstanding (carried into Define as open assumptions)
- [ ] Consent-based interviews and/or brief observation with people in the eventually relevant setting; recruit across genuinely different levels of food control.
- [ ] Test real tasks against current habits, paper/notes and accessible competitors (priority: Rasoi Rani, FreshBoard, Saveful India, My Pantry, PantryPal, Pantrio; also GastroScan/Eatvora if accessible). Verify local features, availability, language and pricing.
- [ ] Decide which need, audience, location and meaningful difference are supported; record disconfirming findings too.
- [ ] Obtain qualified food-safety/regulatory review before giving real food-safety guidance or planning distribution.
- [ ] Verify relevant data licenses and design a credible waste/impact measurement plan if the team later pursues the idea.

## Define — accepted 4 Dec 2026 (“locked in”)

- [x] Working problem statement with stated hypotheses and scope boundary: [02-define.md](../docs/design-thinking/02-define.md).
- [x] Provisional points of view, including a deliberate non-user POV, and personas marked fictional.
- [x] Jobs to be done and decision moments; current (as-is) journey with named evidence gaps.
- [x] Future journey for the proposed workflow: fridge photo → corrected AI suggestions → cooking guidance → recipe memory → editable grocery suggestions.
- [x] Feature hypotheses mapped against advertised competitors; differentiation stated as unproven.
- [x] Measurable success criteria at Define, prototype and outcome levels, with denominators; thresholds marked as goals.
- [x] Assumptions register with kill criteria.
- [x] **User accepted Define on 4 December 2026 (“locked in”).** Audience, location, hackathon scope, interview appetite and safety-review access remain undecided.

## Ideate — drafted 4 Dec 2026, awaiting user review

- [x] Second 2026 competitor verification pass (GastroScan, Eatvora, FridgeSmart, FridgeVis, FridgeSnap AI, What The Fridge?!, Saveful India launch March 2026); Indian market figures checked against UNEP FWIR 2024 and NABCONS/MoFPI reporting: [Task 1](../research/task-01-existing-apps.md).
- [x] Six divergent concepts compared against the Define criteria and kill criteria: [03-ideate.md](../docs/design-thinking/03-ideate.md).
- [x] Convergence proposal drafted (C1 decision-moment companion + C4 weekly “clear-out” framing; C2 no-app fallback; C5 absorbed as safety guardrails; C3 only with a recruited shared-flat participant; C6 optional replenish screen). **Proposed, not chosen.**
- [x] Corrected technical-feasibility assessment (IndianFoodNet30 = 30 cooked-dish classes, 11,487 images — not raw fridge detection; no deployable benchmark for loose Indian produce; curated demo scope proposed).
- [x] Corrected impact model (labelled what-used vs scenario emissions vs counterfactual; “value of food used”, never “savings”).
- [x] Hackathon compliance re-checked against the live rules page (4 Dec 2026); corrected Devpost story skeleton; name-collision risk for “RasOi” flagged.
- [x] A supplied “RasOi” Ideate draft was **not adopted**; its withdrawn 77%-abandonment claim, uniqueness claims and invented figures are documented in [03-ideate.md §0](../docs/design-thinking/03-ideate.md).
- [x] A second supplied draft (“RasOi complete end-to-end spec”: invented test results, withdrawn 77% claim in judge answers, fabricated RCT→recipe-structure linkage, untraceable benchmarks, misdated plan) was audited and withdrawn; salvageable parts recorded in [03-ideate.md §13](../docs/design-thinking/03-ideate.md); verified OWID factor values appended to [Task 5](../research/task-05-carbon-data.md).
- [x] Tech-stack blueprint reviewed: headline versions verified (Expo SDK 58 / RN 0.88), inaccuracies corrected, **local-first endorsed** as the build architecture ([03-ideate.md §14](../docs/design-thinking/03-ideate.md)) — explicitly not a build authorization.
- [x] Mirage (Cactus Compute) verified against official sources and **tested in-house** (OCR failed on synthetic label; produce unidentified; ~2.5–3.1 s/image CPU; no Indic support); rejected as the demo recognition foundation; evidence saved in [notes/mirage-test-2026-12-04/](../notes/mirage-test-2026-12-04/README.md); verdict in [03-ideate.md §15](../docs/design-thinking/03-ideate.md).
- [ ] **User answers the seven §11 questions** (audience, location, scope, interview appetite, safety reviewer, name, solo/team).
- [ ] **User accepts, amends or rejects the §4 convergence proposal.**

- [x] End-to-end concept synthesized into a single reviewable document ([03-final-concept.md](../docs/design-thinking/03-final-concept.md)): recommended direction, verified stack, honest impact story, cut list, decision list. **Not a Prototype approval.**
- [x] User-supplied MASTER PLAN (Phases 1–7) archived verbatim in [notes/raw-master-plan-2026-12-06.md](../notes/raw-master-plan-2026-12-06.md) and corrected into plans/ (files since deleted on user instruction; roadmap, Phase 4–7 detail, 36-item corrections register). Kept as input; **authorizes nothing**; Mirage/Gemini removed per the 4 Dec test.
- [x] **Phase C.4 Outcome Logging implemented** (6 Dec, commit fc2fc00; docs ea515e4): idempotent logOutcome/undoOutcome against real SQLite (better-sqlite3); frozen stays active w/ freezer-only expiry; 'still_have' reinstated (schema v5, lossless recreation verified); kg in grams; ts-node + SQLite assertions green; tsc clean. Shell inventory buttons not yet store-wired (product decision). C.5+ not started.
- [x] **Phase C.5/C.6 Inventory CRUD + Expiry Recompute / Recipe History implemented** (6 Dec, commit fc4fa8e; docs latest, 18): expiry recompute from ORIGINAL added_date on driver change; hard-delete remove with outcome-row cleanup in one transaction; getActiveInventory/getExpiringSoon (overdue included; unknowns excluded; frozen last); markRecipeCooked logs 'used' for earliest-expiry active matches, links outcome→recipe, records history verbatim (never invents quantities); store-layer refreshes wired; REAL-SQLite harness green; tsc clean. B.8 still shell-data — live conversion is a product call.
- [x] **Phase C.7/C.8/C.9 Notifications / Weekly Summary / Rolling 7-day Activity implemented** (6 Dec, commit dc79103; docs latest, 19): local-only notifications (atomic cancel-all reschedule; SQLite snoozes; best-effort background task; lazy permission), outcomes-derived weekly roll-up (B.10/B.11 LIVE; weekly_summary table demoted), rolling 7-day activity count (B.11 LIVE; persisted weekly streak removed — never rendered). Harness green; scheduling NOT executed on device. B.5/B.6/B.8/B.9 remain demo-mode.
- [x] **Phase C.3 Impact Calculator implemented** (6 Dec, commit d063b20; docs 3117a6e): engine (calculateOutcomeImpact + summarizeOutcomes, 0-100% CO₂e range, coverage denominators), logOutcome delegates, getImpactRaw removed, impactStore rebuilt, B.10 + Home teaser LIVE; verified by ts-node; tsc clean. Outcome **logging** still C.4 (impact reads 0 until then). C.4+ not started.
- [x] **Phase C.2 Recipe Scoring implemented** (6 Dec, commit 1a08bd8; docs 19ca14f): pure engine + tolerant ingredient parser (optional→required inversion round-trip verified 30/30), live recipeStore wiring, Home "cook this first" + Cook Tonight now store-driven with disclosed explanations; BEST MATCH only when score > 0; verified by ts-node execution; tsc clean; never rendered. Only C.2 posted so far — C.3+ not started.
- [x] **Phase C.1 Shelf-Life Engine implemented** (6 Dec, commit ad3fc54): `engines/shelfLife.ts` (calculateShelfLife + getUrgency); v4 migration adds `inventory.user_reduce_days`; appStore `defaultReduceDays`; Settings global default + honest shelf-life Data Sources copy; QuickAddSheet "Adjust?" (user's −1/−2 days, collapsed default, per-item override) + opt-in "Applied tip" (×1.1–1.5 user-supplied heuristics, disclosed); engine wired into scan-results, addInventoryItem, UrgencyChip. Spec corrections documented (structural input; multipliers NOT in seed before this spec; freezer→counter fallback flagged; unknown → no fabricated date). Engine smoke-tested via ts-node; tsc clean; never rendered. Only C.1 posted so far — C.2+ not started.
- [x] **Phase B shell part 4 implemented** (6 Dec, commit eb18b83): B.9 OutcomeLogger (bottom sheet, 2×2 grid, 5 s UNDO), B.10 Impact Dashboard (THIS WEEK/ALL TIME/WEEKLY TALLY/HOW WE CALCULATE), B.11 Weekly Summary (“Rest days are fine.”, rolling 7-day), B.12 Settings (mandatory Data Sources + Limitations; Mirage/multipliers/Madurai corrections inline), B.13 Empty States (10-row audit), B.14 Error States (5 variants; root ErrorBoundary; Mirage variant removed). Old dashboard components deleted. B.13/B.14 verbatim table text lost in condensing — reconstructed per stated rules, flagged in [B13-B14 audit](B13-B14-audit.md). tsc clean; never rendered.
- [x] **Phase B shell part 3 implemented** (6 Dec, commit a4d338d): B.6 (Type-to-Add first-class; grouped seed; category stepper; honest shell snackbar), B.7 (3 shell cards + Interstitial AI card → Phase D snackbar), B.8 (real curated steps + shell pantry overlay). tsc clean; seed group counts verified 20/8/12/10; never rendered.
- [x] **Phase B shell part 2 implemented** (6 Dec, commit 9a1fef1): B.3 (Scan tab = Type-to-Add; Variant A camera written against the real v5 API, spike-gated, never run), B.4 (review gate; no user-facing 'confidence' anywhere; honest shell snackbar), B.5 (sections by urgency, 4 swipe outcomes, Tossed grey). tsc clean; never rendered.
- [x] **Phase B shell part 1 implemented** (6 Dec, commit b1a14cf): UrgencyChip/EmptyState/ErrorState/RecipeSuggestionCard/ScanResultItem/QuickAddSheet; B.1 onboarding (copy corrected — no camera claim, no 'save' framing); B.2 home (SHELL DATA placeholders for Phase C; uses spec's absolute metric labels). tsc clean; never rendered on device.
- [x] **A.10 EAS build config implemented** (6 Dec, commit b6d7842): APK profiles dev/preview/production; splash via expo-splash-screen plugin (#2E7D32); no vision-camera plugin / CAMERA permission; eas-cli 28.2.0 project-local; **APK build NOT run — needs user's `npx eas login` + `eas init` + quota**; POST_NOTIFICATIONS flagged for Phase C; prebuild verified clean.
- [x] **A.7 + A.8 + A.9 implemented** per the user's supplied specs (6 Dec; commits 92bf1b5 · be54d0e · 977bdb0): A.7 dataset (withdrawn CO₂e corrected: rice 4.45 / other-veg 0.53 / grapes 1.53; all unverifiable → NULL), 30 curated recipes, schema v3 (cooked); A.8 stores (only appStore + impact streak persisted; honest renames; SQLite truth); A.9 optional Gemini (key git-ignored; curated fallback mandatory; flagged reversal of the no-Gemini decision; untested). typecheck clean.
- [x] **A.5 theme + A.6 database implemented** per the user's supplied spec (6 Dec, commit a9c9f99): MD3 palette, SQLiteProvider+onInit, user_version migration, 8 tables, honest renames (kg_counted/rupee_value_est), NULL-factor exclusion, no invented multipliers, Madurai pricing not adopted. typecheck clean.
- [x] **Phase A executed** at `/home/user/RasOi` (6 Dec): SDK-58 scaffold, 50-item seed (honest estimates), 30 recipes, SQLite schema (6 tables) + idempotent migrate/seed, Zustand+MMKV stores, MD3 theme, navigation skeleton (Tonight/Add/Pantry/Impact), honest impact plumbing (verified OWID factors only; exclusions counted; no ₹-saved/km equivalents), engine stubs (Phase C), AI dir deliberately empty, typecheck + android prebuild clean, git committed. **Phases B–F not started; name undecided; license call pending.**
- [x] The corrected roadmap was **deleted on the user's instruction** and replaced by the user's execution master plan (Phases A–F; user calls it "final"): stored at [plans/00-execution-master-plan.md](../plans/00-execution-master-plan.md) with inline honesty corrections (real weekdays; Mirage/Gemini out of the demo path, spike-gated; "₹ saved"/km/fantom multipliers excluded; ban-phrase grep in pre-submit). **Still not authorized; no code written.**
- [x] Workspace arranged: scratch Mirage venv and watermarked stock previews removed (evidence preserved under notes/mirage-test-2026-12-04/); single repo root `green-shift-hacks/` with docs/ · research/ · notes/ · planning/ · plans/.

## Later phases — explicitly on hold

**Do not begin Prototype, coding or building until the user accepts Ideate and explicitly authorizes the next phase.**

- [ ] **Prototype, only if authorized:** agree Tier 1 scope and test it; no build is underway. Tier-2/3 items (phone-camera inference, Tamil voice, shared mode, grocery calc) are post-hackathon by design.
- [ ] **Impact, only if later pursued:** measure whole-kitchen avoidable waste using a suitable comparison; model emissions and money only with explicit counterfactuals and uncertainty. A 4–6-week controlled pilot would occur after the hackathon deadline, not as current evidence.
- [ ] **Submission, if pursued:** verify eligibility/team, current rules and timing; complete demo, credits and submission checklist before the deadline (10 Dec 2026, 5:00 p.m. EST = 11 Dec, 3:30 a.m. IST; recheck).
- [ ] **Post-submission:** winners were listed in earlier notes for 16 Dec 2026, 5:00 p.m. EST; verify current schedule.
