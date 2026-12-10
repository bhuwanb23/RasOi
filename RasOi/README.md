<p align="center">
  <img src="docs/rasoi-wordmark.png" alt="RasOi — your kitchen, less waste" width="520">
</p>

# RasOi (working title)

> **Use it first.** Cook what's expiring, see honest numbers, keep your data on your phone.
> Green Shift Hacks submission — deadline Thu 10 Dec 2026, 5:00 p.m. EST = Fri 11 Dec, 3:30 a.m. IST.
> Working title only; the name is undecided.

![License: MIT](https://img.shields.io/badge/license-MIT-2E7D32?labelColor=FAFAF5)
![Platform](https://img.shields.io/badge/platform-Android%20(₹10–15k%20class)-1D6FA5?labelColor=FAFAF5)
![Airplane mode safe](https://img.shields.io/badge/airplane%20mode-safe-2E7D32?labelColor=FAFAF5)
![Expo SDK](https://img.shields.io/badge/Expo%20SDK-58-000000?labelColor=FAFAF5&logo=expo)

**Status (6 Dec 2026, end of Phase C write-path wiring): Phase B parts 1–4 done (B.1–B.14). Phases C.1–C.9 implemented and verified — engines executed via ts-node, outcome/CRUD/cook/summary/streak paths executed against real SQLite (better-sqlite3 devDependency). All remaining write surfaces are now LIVE on the SQLite stores: B.5 pantry (CRUD + swipe outcomes + UNDO), B.6 type-to-add, B.8 “I cooked this!”, B.9 outcome sheet, Home Use-Soon queue, scan-results write path. `npm run verify:phase-c` ALL GREEN; typecheck exit 0. Still not proven on any device/emulator/APK; notifications scheduled but never fired; A.10's APK build requires the user's EAS account. Phases D+ not started.**

## What this is / is not
A use-it-first kitchen companion for Indian kitchens: capture what you have (type it, or scan it once the on-device spike passes) → see it sorted by days-left → cook what's expiring (30 curated South-Indian use-it-up recipes) → log outcomes (used / frozen / part-used / tossed) → see **honest** impact numbers.

**Not:** a food-safety tool · a calorie tracker · a savings calculator · a cloud app.

## Stack (verified 4 Dec 2026)
Expo SDK 58 · React Native 0.88 · React 19.3 · TypeScript strict · Expo Router (typed routes) · React Native Paper (MD3, A.5 palette) · **expo-sqlite via `<SQLiteProvider onInit={migrateAndSeed}>`** · Zustand + MMKV (UI cache / app flags) · fully offline — no account, no backend, no key.

Camera (`react-native-vision-camera`) is a dependency only; **the demo path does not depend on it.** It activates only if a half-day spike on the demo phone reaches ≥80% top-1 on our own controlled 60-item set. No Mirage/Cactus anywhere. **Gemini exists only as the A.9 optional extra below — the curated 30 recipes are the floor; the demo never depends on the network.**

## Requirements & setup
- **Node.js ≥ 22.13.0** (SDK 58 requirement) · npm 10+
- mid-range Android (₹10–15k class) for the dev build

```bash
npm install --legacy-peer-deps   # peer-dep resolution; Expo SDK 58 + RN
npx expo prebuild     # generates android/ and ios/ (git-ignored)
npx expo run:android  # development build — Expo Go CANNOT run this app
```

Quality gates (all passing 6 Dec 2026): `npm run typecheck` · `npm run verify:phase-c` (exec evidence for every Phase C engine + the SQLite write paths, against an in-memory DB — pure logic, native notification delivery excluded) · `npx expo prebuild --platform android --no-install` · seed/reference validation (50 items, 30 recipes, all refs resolve, CO₂e categories in the verified OWID extract).

## A.7 seed data (supplier-spec 6 Dec 2026, corrected inline)
50 items (20 vegetables · 8 fruits · 12 staples · 10 cooked dishes, counter/fridge lifetimes, ₹/unit estimates, Tamil names as supplied — **unreviewed, hidden from UI**) and 30 curated use-it-up recipes (source `curated`, refs resolve to seed slugs). **No `seasonalMultipliers`** (withdrawn — provenance-less), **no Madurai/Chennai framing** (location undecided).
Corrections to the supplied spec (withdrawn, never shipped): Rice 3.55 → **4.45** · Other vegetables 0.47 → **0.53** · Grapes 1.05 → **1.53** (Berries & grapes). Unverifiable values → NULL and excluded: herbs/spices "0.40 est", eggs 4.67, paneer 23.85, citrus 0.39, jaggery/cane-sugar 3.20, coconut oil 3.00, groundnuts 3.23, all cooked-dish composites. Freezer lifetimes not supplied → NULL, not 0. Seed is transactional (`seed_version=3`); the spec's `user_version=1` gate plan was superseded by the A.6 onInit migration (single source of truth: `PRAGMA user_version`). <500 ms first-launch target **unmeasured** — runtime never executed.

## A.8 stores (as specified 6 Dec 2026, corrected inline)
Five Zustand stores. Persist (MMKV) only: `appStore` + `impactStore.streakDays`. Everything else recomputes from SQLite (the truth). Writes go UI → store action → SQLite → cache reload; the db is registered **once** in `_layout` onInit — no second seed gate. Honest renames: `totalKgCounted` / `totalValueEstInr` ("value of food cooked from stock (est.)") / `totalCo2eScenarioKgMax` — never "saved/avoided". `usedPercentage` = (used+frozen)/resolved only. `currentSeason` and `hasSeeded` were dropped (season existed only for invented multipliers; the seed flag disagreed with SQLite truth). `weekly_summary` roll-ups stay Phase C; the streak is forgiving (current week never breaks the chain).

## A.9 Gemini (optional extra as specified 6 Dec 2026, hardened + flagged)
`@google/generative-ai` added (this **reverses the A.3 "no Gemini" decision** at the user's explicit instruction — flagged for the record). Key lives in git-ignored `.env` → `app.config.ts extra.geminiApiKey` → `Constants.expoConfig.extra` (reads at config time; not inlined beyond `extra`). `.env.example` committed with placeholder; **no key in repo history — verified**. `gemini-2.0-flash`; JSON-only contract; **model's Tamil output discarded** (unreviewed); 1 call / 5 min client-side limit; identical-input cache; failures cached as null (no retry storms); any failure → deterministic curated fallback (mandatory). Generated output is labelled `source: 'gemini'` + `unverified` — never present as verified. **Key is extractable from any shipped bundle** — use a restricted, throwaway key and rotate after the demo; production needs a server-side proxy. Never tested at runtime (no key, no device).

## A.10 EAS build config (as specified 6 Dec 2026, corrected + scoped to what can be verified here)
- `eas.json`: development (dev client, internal, **APK**) · preview (internal, APK) · production (APK, autoIncrement). `cli >= 16.0.0` — the spec's `>= 15.0.0` satisfied by the newer floor; `appVersionSource: remote` kept.
- App version bumped to **1.0.0** (per spec — cosmetic; revert freely; README otherwise says v0.x until the submission call).
- Splash uses the installed SDK-58 **`expo-splash-screen`** plugin with the real asset `assets/images/splash-icon.png` on `#2E7D32` (the spec referenced a non-existent `splash.png`; the legacy `splash` key was dropped for the plugin path). Adaptive icon foreground = `icon.png` on `#2E7D32` (per spec). Splash/icon art remains **Expo placeholder artwork**, not RasOi branding.
- **NOT re-added:** the `react-native-vision-camera` config plugin (v5.2.5 has no `app.plugin.js` — re-adding it crashes `expo prebuild`, verified in Phase A.3) and the `CAMERA` permission (spike-gated; verify in manifest after any camera work).
- **Omitted:** `assetBundlePatterns` (no-op in SDK 58) and `extra.eas.projectId: "your-eas-project-id"` (a committed placeholder is worse than none — `eas init` after login writes the real id).
- **`eas-cli` is deliberately NOT a project dependency** — `expo-doctor` flags a locally installed global CLI; use `npx eas-cli@latest …` instead. The EAS project is linked via `npx eas-cli@latest init` (real `extra.eas.projectId` in `app.json`); authentication lives in your Expo account, never in the repo.
- **Build command:** `npx eas-cli@latest build --platform android --profile production` (APK). Auth/login is interactive and belongs to the user; free-tier quotas are theirs to spend.
- Prebuild re-verified after the config change (`--platform android --no-install`, exit 0; `android/` deleted after verification). Manifest inspected: **no CAMERA**. `POST_NOTIFICATIONS` was absent at that audit; **declared in `app.json` `android.permissions` (6 Dec 2026, Phase C write-path pass)** — Android 13+ builds can now request notification permission; prebuild/APK not re-run and delivery still unverified on a device.

## Phase B shell, parts 1–3 (as specified 6 Dec 2026, corrected inline)
**B.6** Type-to-Add is the first-class add path (“Add Items”; grouped 50-item seed 20/8/12/10 — count-verified; English+Tamil substring search; category-aware stepper; live shelf-life preview — **no seasonal multipliers**; **LIVE: adds via `inventoryStore.addItem` (C.1 estimate), recently-added chips derived from the newest inventory rows). **B.7** Three spec'd cards in urgency order, “#1 BEST MATCH” chip on the first only; dashed AI card → “connects in Phase D” (no Gemini call made); footer keeps “Recipe quality not verified.” **B.8** Real curated seed steps; pantry overlay is **LIVE** (recipe ingredient slugs matched to active inventory rows, earliest expiry first; sections hidden when empty) and “I cooked this!” is **LIVE**: `recipeStore.markRecipeCooked` (history row + `used` outcomes, recipe-linked, −15 repeat penalty input). No invented difficulty labels.

### Parts 1–2
**B.3** Scan tab renders the Type-to-Add screen (`isMirageEnabled()` defaults to false); the camera variant was written against the installed vision-camera **v5.2.5** API (`usePhotoOutput` + `capturePhotoToFile`) — the spec snippet targeted the pre-v5 API — and is never run; camera permission stays out of the manifest (spike-gated). **B.4** Review gate: no user-facing “confidence”/% anywhere (“Looks right” / “Not sure about this one”); the shell CTA persists nothing and says so. **B.5** Sections by urgency, 4 swipe outcome actions (Tossed stays grey); footer states storage-class defaults (no Madurai framing); Tamil subtitles shown as supplied (unreviewed). Dead scaffold deleted (DetectedItemCard, InventoryList, CameraView/ScanOverlay/ConfidenceBadge).

### Part 1

Shared components per spec: `UrgencyChip` (every chip always carries “(est.)”; spec hexes — **#4CAF50+white fails AA, Phase E will fix**), emoji `EmptyState` (outlined action only, never disabled), `ErrorState` (≥1 working alternative), `RecipeSuggestionCard`, `ScanResultItem` (<70% confidence → “check me” + suggestions; null shelf-life → “no estimate — check before use”), `QuickAddSheet` (nothing persisted), `InventoryItem` (swipe via `ReanimatedSwipeable`; root wrapped in `GestureHandlerRootView`).
B.1: 3-slide button-driven pager; copy corrected (**no camera claim; “See What You Used” not “Save”**). B.2: Appbar header (ரசோய் — unreviewed Tamil, shown as supplied), USE SOON queue (**LIVE** — `inventoryStore.items`, daysRemaining ≤ 6, tap → Pantry), COOK THIS FIRST card (**LIVE** — C.2 engine), THIS WEEK teaser (LIVE — impactStore). All `SHELL_` markers removed. Deviations and the node_modules/.git-identity snapshot gaps are logged in the green-shift-hacks decision-log (latest, 10).

## Phase B shell, part 4 (as specified 6 Dec 2026, corrected inline)

**B.9 — OutcomeLogger** (`src/components/inventory/OutcomeLogger.tsx`): reusable bottom sheet — 2×2 grid (✅ Used #E8F5E9/#2E7D32 · 🧊 Froze #E3F2FD/#1565C0 · 📦 Still have #FFF8E1/#F57F17 · 🗑️ Tossed #F5F5F5/#616161, never red), verbatim “No worries either way. This just helps track your kitchen.”, 5-second UNDO Snackbar (`duration={5000}`), “~₹N (est.)” appended only for Used. Inventory row tap opens it; swipe stays 1-tap direct-log; "I cooked this!" stays a direct-log snackbar. Rewrote the previously in-repo component (it was an unused button strip, imported nowhere).

**B.10 — Impact Dashboard** (`src/app/(tabs)/impact.tsx`): THIS WEEK (Items used N of M, N green/M muted; Food cooked ~₹N (est.); CO₂e range ~N–M kg (est.) — always a range) · ALL TIME rows · WEEKLY TALLY rows → weekly-summary · HOW WE CALCULATE always visible (plain language; "rough averages, not your actual purchase price"; "Global averages. Not India-specific."; links to Settings → Data Sources). Replaces and deletes the earlier `components/dashboard/*` + `useImpactStats` (chart/streak infra removed).

**B.11 — Weekly Summary** (`src/app/weekly-summary.tsx`): counts (tossed #757575) · Food cooked + CO₂e range · ACTIVITY card “🔥 Active days: 5 of 7” + verbatim “Rest days are fine.” — a rolling 7-day count, no streak to break, no badges, no loss aversion · zero-logged state.

**B.12 — Settings** (`src/app/settings.tsx`): notification switches (default ON, #2E7D32), storage default picker wired to the shared `appStore.defaultStorage` (Type-to-Add honours it), **Data Sources & Method** (full Poore & Nemecek cite, Science 360(6392), 987–992; OWID CC BY; "global averages, not India-specific"; no-category → absent, never guessed), shelf life = storage-class defaults not climate-adjusted, prices = Dec 2026 Indian retail estimates, Gemini Flash clearly labelled AI-generated/not chef-verified with the 30 curated recipes as the mandatory offline floor, **Limitations** ("When in doubt, discard." verbatim; no guarantees; 50 items max), About. **Corrections inline:** Mirage attribution removed (tested in-house 4 Dec, rejected); Madurai seasonal multipliers and “Madurai retail averages” removed (withdrawn/location undecided); github placeholder removed.

**B.13/B.14 — Empty/Error states:** 10 empty-state sites audited zero-guilt/possibility-framed (audited in the workspace `green-shift-hacks/planning/B13-B14-audit.md`); root `ErrorBoundary` renders a real screen with retry; B.14 Mirage variant removed. Double stack/Appbar headers fixed. 5 dead files removed.

## Phase C.1 — Shelf-Life Engine (6 Dec 2026, spec corrections inline)

`src/lib/engines/shelfLife.ts` — pure, injectable-clock. `calculateShelfLife({ foodItem, storageMethod, addedDate, userReduceDays?, tipApplied?, today? })` → `{ estimatedExpiryDate, daysRemaining (floored, can be negative/overdue), shelfLifeDays, isEstimate: true, method }`. Freezer NULL → counter fallback **with disclosed note**; unknown base → **no fabricated date** (urgency `critical`); the five storage-tip multipliers (×1.1–1.5, **user-supplied** kitchen heuristics — never measurements) apply only on an explicit per-item "Applied tip" tick and are disclosed in the method string. **No seasonal/climate factor exists anywhere** — the withdrawn Madurai tables are not implemented. The replacement: user-controlled reduction (`userReduceDays`, −1/−2), global default in Settings, per-item override in the Quick-Add sheet ("Adjust?", collapsed by default). Persisted as `inventory.user_reduce_days` (schema v4, additive ALTER migration). Engine is the single source for chips (`getUrgency`), the scan-results preview, the QuickAddSheet preview, and `addInventoryItem`’s `estimated_expiry`. Smoke-tested via ts-node against the real module (freezer fallback, tip opt-in, reduce clamp at 0, 0.5-day milk → “use today”, unknown → no date, urgency map). Executed via `npm run verify:phase-c` against production code (in-memory SQLite); screens wired to it 6 Dec 2026. Never rendered on a device.

## Phase C.2 — Recipe Scoring Engine (6 Dec 2026, spec corrections inline)

`src/lib/engines/recipeScoring.ts` — pure, deterministic, explainable. `scoreRecipes(inventory, recipes, recentlyCooked)` implements the spec weights (+10 critical ≤0d · +5 near-expiry 1–2d · +2 warning 3–4d · +0.5 safe · +3 per matched ingredient · −8 per missing required · −15 recently-cooked; clamped ≥ 0; ties break by recipe id). Pantry staples (`foodItemId: null`) are never checked and never count as missing. Matched items with unknown lifetime earn the +3 match bonus but make no at-risk claim. `atRiskIngredientsUsed` = known-lifetime matches ≤ 4 days. The DB’s ingredient JSON stores `optional` (inverted) — `parseRecipeIngredients()` normalizes; verified round-trip on all 30 recipes (88 ingredients, 84 required).

**Wiring (spec table):** Home “Cook this first” = live `recipeStore.cookTonightRecipe` (explanation always shown; honest empty state) · Cook Tonight list = live `recipeStore.suggestedRecipes` · “#1 BEST MATCH” shows only when the top score > 0 · `markCooked` triggers rescoring (repeat penalty). Suggestions recompute on screen mount and inventory changes only — never in background.

Recipe Scoring: RasOi ranks recipes using a hand-tuned urgency-weighted heuristic. Recipes that use more soon-to-expire items score higher. Weights (+10 for critical, +5 for near-expiry, −8 per missing ingredient, etc.) were chosen for plausible behavior, not empirically validated against user outcomes. This is a prototype heuristic, not a tested algorithm.

## Phase C.3 — Impact Calculator (6 Dec 2026, spec corrections inline)

`src/lib/engines/impactCalculator.ts` — `calculateOutcomeImpact` (per-outcome write: frozen counts toward Items used but carries **0 ₹/CO₂e** — the food isn't consumed yet; tossed/partial_used carry 0 of everything; grams verbatim) and `summarizeOutcomes` (**Items used = used + frozen, denominator = ALL outcome rows**; **Food cooked = Σ used only**; **CO₂e low bound is ALWAYS 0.0** — the revised 0–100% displacement range, replacing both 30–100% and point estimates). CO₂e-factor coverage is counted and disclosed (“Factors cover N of M used item(s)”). Explanations are verbatim-with-corrections: no Madurai anywhere (“approximate Indian retail estimates, Dec 2026”), Poore & Nemecek via OWID, “The truth is unknown.”

**Wiring (spec table):** B.10 Impact Dashboard = LIVE (`impactStore.thisWeek/allTime/weeks`; “Still have” tally row dropped — snoozes aren’t persisted; fresh install shows the zero state) · Home “This week” teaser = LIVE · `logOutcome` delegates to the engine (and now stores grams, not kilograms — the pre-existing code divided by 1000; no shipped path had written an outcome, so no repair needed). **The outcome-logging path itself is C.4** — until it lands, outcomes read 0 and dashboards honestly show the zero state. Verify: ts-node smoke (frozen 0/0; summary arithmetic exact; coverage disclosed; empty zeros).

## Phase C.5/C.6 — Inventory CRUD + Expiry Recompute / Recipe History (6 Dec 2026, spec corrections inline)

`updateInventoryItem` recomputes `estimated_expiry` only when an expiry driver (storage / userReduceDays / tipApplied) changes, **always from the original added_date, never today**; quantity-only edits leave expiry untouched. `removeInventoryItem` hard-deletes the item and its outcome rows in one transaction ("added by mistake" — no outcome recorded; an outcome is never forged or orphaned). `getActiveInventory` orders non-frozen (most urgent first; **unknown expiry last** — unknown is not urgent) with frozen last; `getExpiringSoon` includes overdue items, excludes unknown lifetimes, includes snoozed items (snooze ≠ hidden). `markRecipeCooked` (C.6) records the cook (history is never idempotent), then logs `used` for each matched **earliest-expiry active** pantry item (one item per ingredient, recipe-linked), refreshing suggestions/history/impact/pantry caches at the store layer. Executed via `npm run verify:phase-c` against production code. Screens wired to it 6 Dec 2026 (user-authorised flip); never rendered on a device.

## Phase C.4 — Outcome Logging Logic (6 Dec 2026, spec corrections inline)

Idempotent `logOutcome` (used/tossed/expired terminal → no-op with existing outcome returned; **frozen keeps status `active`**, flips `storage_method` to `freezer`, expiry recomputed **freezer-only** — null lifetime ⇒ null expiry, the C.1 counter-fallback is deliberately not applied in this path) and `undoOutcome` (restores only derivable state — storage is never invented; snoozes cleared, outcome rows deleted). **“Still have” is reinstated as an outcome row** (schema v5; 0 kg/₹/CO₂e; status stays `active`; stamps `muted_until = today + 2` for C.7’s notifier). `kg_involved`/`kg_counted` are **grams** (pre-existing code stored kg). Store layer recomputes impact tallies after real writes (`inventoryStore.logOutcome`/`undoOutcome` → `impactStore.loadAllStats`). **Verified against real SQLite**: full matrix executed (write values, idempotent relog, tossed-terminal, freeze→cook→used, snooze +2d, undo ×3, and a lossless v4→v5 recreation). As of 6 Dec 2026 (user order) the pantry UI (B.5) calls these actions live, incl. a 5 s UNDO snackbar on row outcomes.

## Phase C.7/C.8/C.9 — Notifications / Weekly Summary / Rolling 7-day Activity (6 Dec 2026, spec corrections inline)

Local-only notifications (`expo-notifications`, no server/credentials): max 1 daily at-risk alert (only when a due item exists; ≥1.0 days ≤ 1 day; snoozed items excluded — mutes live in SQLite `muted_until`, never a second MMKV list) + optional Sunday 10:00 clear-out (only with items due within 4 days). Cancel-then-reschedule is atomic (`refreshNotificationSchedules`) so the Sunday alert survives inventory writes. Foreground path (app open/inventory change/settings change) is primary and reliable; a best-effort 12 h background task (`expo-background-fetch` + `expo-task-manager`, both present in package.json) is registered but Android OEM batteries make no promises. Permission asked lazily; denied ⇒ app fully works, silence. C.8 weekly roll-up is computed from `outcomes` in TS (Monday-anchored ISO weeks; ₹/CO₂e from `used` only; snoozes/frozen/tossed count as tracked, zero money) — **the `weekly_summary` table is demoted to an unused optional cache**. C.9 replaces the old persisted (and never-rendered) weekly streak with a rolling 7-day activity count, not persisted anywhere; B.11 is LIVE on it. B.10 weekly rows show used/frozen/still-have/tossed per week.

## Phase C — write-path wiring (6 Dec 2026, user-authorised flip)

The remaining demo-mode write surfaces now call the verified stores/engines (user order 6 Dec: “Great, complete the missing part of phase c”):
- **B.5 Pantry** (`(tabs)/inventory.tsx`): list = `getActiveInventory` (urgency order, unknown last, frozen last) joined with `food_items` (Tamil name for search, ₹-priced per unit). Swipe left → **Edit** (quantity/storage only; expiry recomputes **from the original added_date**, never today) + **Remove** (explicit confirm; hard delete — “added by mistake”). Swipe right / tap → B.9 sheet or direct row outcomes. Row outcomes show a 5 s **UNDO** snackbar (`inventoryStore.logOutcome`/`undoOutcome` — idempotent; `alreadyLogged` surfaces “Already recorded — nothing changed”). Unknown lifetimes render as “Unknown — check before use”, never as safe or urgent.
- **B.6 Type-to-Add** (`manual-add.tsx`): real write via `inventoryStore.addItem`; recently-added chips derived from the newest inventory rows (never hardcoded); ml ≈ 1 g; **unit='piece' rows store the piece COUNT in `quantity_g`** (grams are meaningless for eggs/coconut/idli/chapati leftovers).
- **B.9 Outcome sheet**: unchanged presentation; persistence is live at the screen layer (B.5). Tossed stays neutral grey.
- **B.8 Recipe detail**: pantry overlay **LIVE** (ingredient `foodItemId` slugs ↔ active inventory rows, earliest expiry first; “No invented difficulty”). “I cooked this!” → `recipeStore.markRecipeCooked({ recipeSlug, … })` with **no-inventory matches still recording history**; slug resolved via `getRecipeIdBySlug` (store accepts `recipeSlug`). Hooks order fixed (unconditional hook order before the unknown-slug early return).
- **B.2 Home**: `SHELL_USE_SOON`/`SHELL_EXTRA_COUNT`/`SHELL_HAS_ITEMS` gone; Use-Soon queue reads the inventory store (+ “See pantry →”).
- **B.4 Review gate**: **contains zero sample detections** — `detections` JSON param (Phase D output) parses to a review list; absent/invalid ⇒ empty state → type-to-add. “Add N items” → one `inventoryStore.addItem` per row (`addedVia: 'scan'`) + real count snackbar. (Camera capture is Phase D only; `isMirageEnabled()` false by default — the screen is unreachable in Tier 1.)
- **Piece-priced ₹ estimates**: `calculateOutcomeImpact` gained an optional `unit` parameter — 'piece' rows: ₹ = count × per-piece price, **mass excluded (never invented)**, CO₂e excluded (per-kg factors N/A; all piece seeds already carry `co2e_per_kg: null`). kg-derived rows unchanged. `npm run verify:phase-c` extended with the piece branch — **ALL GREEN**; typecheck exit 0.
- **`POST_NOTIFICATIONS` declared** in `app.json` `android.permissions` (Android 13+ builds can request notification permission). Notification tap routes to `/(tabs)/inventory` (d8a0495). **Delivery unverified — no device/APK yet; the strongest honest label for C.7 is “logic verified, delivery unverified.”**
- **Unknown** (C.1 “no fabricated date” rows) display as grey “check before use” chips — never red, never green.
- The `getActiveInventory` join gained `name_tamil`, `price_per_unit_inr`, `unit` (read-only display aids; Tamil labels remain **unreviewed** and are used only as *search keys*, never as display copy).

## Phase E — Polish (6 Dec 2026, as specified)

Perceived-quality pass. **E.1:** splash holds until DB migrate/seed/store warm-up resolves (fail-safe hide after 10 s); home shows a skeleton briefly while stores hydrate; **outcome logging is now crash-proof and atomic** — `inventoryStore.logOutcome` wraps the query in try/catch (failure ⇒ visible state resyncs + "Not saved — database unavailable", item reappears), and `queries.logOutcome` now runs as ONE SQLite transaction (BEGIN/COMMIT) so outcome + status update can never half-land. Rows exit via an ≈180 ms slide-out (used/tossed only); entry animation for the just-added row (`inventoryStore.lastAddedId`, ≈220 ms). **E.2:** every custom animation gates on `useReducedMotion()` (system `reduceMotionChanged`); impact dashboard numbers tick up (≤500 ms, ease-out cubic; reduced motion ⇒ final value); onboarding has one shared animated dot strip; `UrgencyChip` cross-fades tone color over 200 ms (JS driver — RN color props are not native-driver-capable, documented exception); `OutcomeLogger` ✅ springs on "Used" confirmations; CameraVariant (spike-gated) has a FAB pulse ring + shutter flash. Architecture notes: the DB is synchronous SQLite, so "optimistic async" is realized as animate-then-write with instant failure rollback; `useNativeDriver: true` everywhere except color/width interpolations; `AnimatedNumber` never animates non-existent values; skeletons appear only while data is actually unavailable (never "just in case").
**Verification status:** code-complete, `tsc` clean, Metro Android bundle exports, `verify:phase-c`/`verify:phase-d` ALL GREEN. **NOT verified:** how any of this feels on the demo phone (60 fps?), real reduced-motion behaviour, splash timing on cold start, animation hitches with 50 rows. AA text contrast review (see B.2/A.5 notes) is still open. `undoOutcome` remains non-atomic (documented, not silently fixed).

## Phase E.6 — Performance pass (6 Dec 2026, as specified)

**Indexes:** all 5 spec indexes confirmed in `schema.ts` (`idx_inventory_status` · `idx_inventory_expiry` · `idx_inventory_food_item` · `idx_outcomes_date` · `idx_recipe_history_date`) — plus a NEW v7 migration `idx_inventory_item_date ON inventory(food_item_id, added_date)` (fresh DDL **and** `migrations.ts` v6→v7 branch; `USER_VERSION` now 7) backing the duplicate-add check (`countActiveAddedToday`). `verify:phase-c` now asserts all indexes exist in fresh DDL.
**Lists:** Pantry is now a `SectionList` — sections `Use today` · `Use this week` · `Looking good` · `❄️ Frozen` · `Unknown — check before use` (footer + empty-state preserved), `stickySectionHeadersEnabled`, `initialNumToRender={10}`, `maxToRenderPerBatch={10}`, `windowSize={5}`, `keyExtractor={(…) => \`inv-\${id}\`}`. **Deliberate deviation from the spec: no `getItemLayout`** — rows wrap on long names, so fixed offsets would corrupt scroll position; `removeClippedSubviews={false}` (ReanimatedSwipeable rows must stay measurable). Enter/exit row animations, swipeables, haptics, and reduced-motion behaviour all preserved. Cook-Tonight suggestions are now a `FlatList` (same windowing props) with the AI card + method note as `ListHeaderComponent`/`ListFooterComponent`.
**Memoization:** `InventoryItem` and `RecipeSuggestionCard` are `React.memo`; lists pass stable per-item callbacks via memoized `Record<id|slug, handlers>` maps; `finalizeOutcome`/`handleOutcome` are `useCallback`. Zustand selectors were already minimal (each screen selects only what it renders) — verified, not blanket-changed.
**Image optimization (takePhoto speed, `deleteAsync` after confirm): SKIPPED — the Mirage spike has not passed and the camera is unreachable in the default build; no speculative edits to that path.**

### Bundle size (per E.6 — estimates until the Day-4 EAS release build; NOT device-verified)

| Component | Estimated size |
|---|---|
| Base Expo app (Hermes + RN runtime) | ~15 MB |
| expo-sqlite | ~1 MB |
| react-native-mmkv | ~0.2 MB |
| zustand | ~8 KB |
| react-native-gifted-charts + svg | ~2 MB |
| react-native-vision-camera (Phase D only) | ~3 MB |
| cactus / ExecuTorch + Mirage runtime (Phase D only) | ~25 MB |
| expo-generative-ai | ~100 KB |
| Bundled seed DB (50 items + 30 recipes) | ~50 KB |
| **Total — Tier-1 build (no Mirage)** | **~22 MB** |
| **Total — Tier-2 build (with Mirage)** | **~47 MB** |

**Actual EAS production APK (10 Dec 2026): 145.3 MB** — build `e4529ed6`, version 1.0.0 / versionCode 7, artifact https://expo.dev/artifacts/eas/8leA_lpW9cijqaPuDH8ZB-z6PAsxALii0KU49NpF1nU.apk (local copy `rasoi-v1.0.0-production.apk`, SHA-256 `E3984BB3…E1CE1D`). This real number supersedes the estimates above; the size is dominated by multi-ABI native libraries.

## Phase E.8 — Food safety audit (6 Dec 2026)

Static code-level audit of all food-safety-relevant copy against the 24-checkpoint spec — full detail in `docs/E8-food-safety-audit.md`. **Fixes applied:** new shared `src/lib/utils/formatters.ts` (`formatCO2e` — < 0.1 kg keeps two decimals; `formatRupees` — < ₹1 renders `<1`, lakh scaling at the top), wired into impact dashboard, home teaser, weekly summary, inventory snackbar, and outcome logger; Pantry filter chip renamed **"Safe" → "Looking good"**; every ₹/CO₂e display carries `(est.)` and `formatCO2e` keeps the 0.04-type values visible. **Not closed:** on-device rendering, second-human reading, Settings sign-off lines (Audited by / Date / Result) — all device- or human-only; the OCR lines are N/A (OCR disabled).

### Day-4 performance checklist (device-only — see E.7 physical-test doc)

Cold start < 3 s (splash → Home) · Home renders 7 items < 500 ms · 20-item scroll at 60 fps (no dropped frames in 10 s fling) · Pantry search filters instantly while typing · Outcome sheet < 200 ms to interactive · Outcome tap feels instant (exit animation ≤ 180 ms) · Impact dashboard < 500 ms to final values · Cook-Tonight list < 300 ms · peak memory < 150 MB · DB ≤ 1 MB after full seed. **None of these can run in the dev sandbox — the measurement harness for every one of them lives in `docs/E7-physical-test.md`.**

## Architecture (Phase F)

Layered Expo Router app, fully offline-capable. In one line: **screens → Zustand stores → pure engines (shelf-life, scoring, impact, notifications) → SQLite (WAL, 8 tables, v7 via PRAGMA user_version)**; the only network path is the optional, hard-gated Gemini card (`isGeminiEnabled()` — default false, never in the demo path) and no image/AI path is reachable in a default build.

![RasOi architecture — 100% on-device, airplane-mode safe](docs/architecture.png)

**Manual QA & submission program — [`docs/manual/`](docs/manual/README.md):** hackathon compliance matrix (eligibility, requirements, disqualifying risks), environment/build steps, 5-minute smoke test, the detailed device-test procedures E7 assumes, performance measurement with `adb`, accessibility + reduced motion, notification manual tests, failure-injection matrix, regression checklist, defect-log template + known-issue register, release-readiness checklist, the judging-criterion evidence map, and a field-by-field Devpost submission checklist.

**Technical diagrams — [FIG 01–16, the whole build in pictures](docs/diagrams/INDEX.md):** system context · module topology · ERD · migration ladder · outcome write · type-to-add · shelf-life · scoring · impact math · notifications · cook logging · state vs persistence · failure matrix · release pipeline · AI gate · cold start. Masters are SVG, rasters PNG, generated by `scripts/generate-diagrams.py`.

![RasOi module topology — screens, stores, engines, data](docs/diagrams/fig-02-module-topology.png)

### Impact, honestly

![RasOi impact numbers — exact counts, labelled estimates, always-0 low bound](docs/impact-infographic.png)


## A.5 theme (as specified 6 Dec 2026)
Kitchen Herb Green (`primary #2E7D32`, light `#60AD5E`, dark `#005005`, container `#C8E6C9`) + Warm Turmeric (`#F9A825`, container `#FFF8E1`). Semantic urgency: safe `#4CAF50` · warning `#FF9800` · critical `#F44336` · frozen `#42A5F5`. **Tossed outcome is grey `#9E9E9E`, deliberately not red.** Warm off-white background `#FAFAF5` — a kitchen counter, not a hospital. System fonts (Roboto/SF Pro), 8-point grid, MD3 via `<PaperProvider theme={rasOiTheme}>`. AA review happens in Phase E QA; urgency fills carry dark text.

## A.6 database (as specified 6 Dec 2026, corrected inline)
8 tables via PRAGMA user_version migration (v1 → v2 drop & recreate — dev DBs only, no production data): `food_items` (INTEGER PK + `slug` authoring key), `inventory` (quantity in **grams**, `added_via` = scan|manual|quick_add, status active|frozen|used|tossed|expired), `outcomes`, `recipes`, `recipe_history`, `weekly_summary`, plus `settings` + `meta` (seed audit). Indexes per spec. WAL mode.

**Honesty corrections to the supplied A.6 (all deliberate):**
- `co2e_per_kg` nullable — herbs/eggs/butter/etc. have no verified factor; NULL rows are **excluded** from CO₂e tallies, never guessed.
- `estimated_expiry` nullable — unknown items carry no fabricated date.
- **`storage_tip_multiplier` does not exist** — no invented shelf-life multipliers; tips are practical text only.
- `kg_saved` → `kg_counted` · `rupee_saved` → `rupee_value_est` · `co2e_avoided` → `co2e_scenario_kg` (zero for tossed/part-used). "Saved" copy is banned app-wide; money is **"value of food cooked from stock (est.)"**.
- `partial_used` outcome leaves the item active and counts **0 kg** (unknown portion — never invented).
- Prices are ₹/unit mid-range retail estimates (Dec 2026) — **not live prices, not Madurai/Chennai-specific** (location undecided; re-baseline when chosen).
- Tamil names (`name_tamil`) exist only as nullable columns; **no Tamil label ships until human-reviewed**.

## Brand assets

`assets/brand/` holds the hand-authored SVG masters (no fonts required to render; generated 6 Dec 2026 in this project, MIT-licensed like everything else): `rasoi-mark.svg` (pot + herb mark), `rasoi-icon*.svg` (app icon, adaptive foreground + mono themed-icon silhouette), `rasoi-wordmark.svg`, `splash-icon.svg`, `rasoi-impact-infographic.svg`, and `docs/architecture.svg`. Rasters are produced from them with cairosvg at the sizes referenced by `app.json` (`icon.png` 1024 · `android-icon-foreground/background/monochrome.png` 1024 · `splash-icon.png` 512 · `favicon.png` 48). Larger docs copies live in `docs/`. **No Tamil glyphs are baked into the raster art** (no Tamil-capable font in the build environment); the ரசோய் wordmark in-app renders with system fonts, and README text is browser-rendered.

## Data sources & licensing
- **GHG factors:** Poore & Nemecek (2018), global means, ref. 2010, via Our World in Data ("GHG per kg"). OWID processing is **CC BY**; original licensing must be checked before reuse. Zenodo mirror used for verification: `zenodo.org/records/14916809`. Only categories in the checked extract are used — nothing invented.
- **Prices/shelf life:** conservative rounded estimates, Dec 2026, labelled everywhere; FSSAI use-by dates outrank this app.

## Non-negotiable honesty rules (enforced in copy & UI)
- "value of food cooked from stock (est.)" — never "₹ saved".
- CO₂e = 0–100% displacement **scenario**, "estimated, not measured"; denominators always shown; exclusions always stated.
- Food logged ≠ food saved; whole-kitchen counting only.
- Not a food-safety tool. When in doubt, discard. FSSAI use-by outranks this app.
- No network in the demo path; airplane mode works (demo video shows it).

## Impact story (defendable)
Three labelled numbers — items used / captured, value of food cooked (est.), scenario CO₂e range — computed only from rows with verified factors/prices and known quantities; everything else reported as **excluded**. No projections to users, no "km not driven", no "₹ saved".

## Methodology (as of Phase C — corrected copy)

**Shelf-life estimates.** Based on FSSAI general guidance and common storage references. No seasonal adjustment is applied automatically — no reliable published data exists for seasonal shelf-life multipliers in Indian household conditions. You can reduce estimates by 1–2 days (Settings → Default shelf-life reduction), and per item via the add sheet. Five items carry an optional storage-tip multiplier (×1.1–1.5: coriander, curry leaves, green chili, ginger, milk); it applies only when you tick “Applied tip” — a rough kitchen heuristic, not a published measurement, disclosed wherever used. Estimates are not food safety guarantees. When in doubt, discard.

**Impact numbers.** Items used = `used` + `frozen` outcomes out of all tracked outcomes. “Food cooked” (₹) uses approximate Indian retail estimates (Dec 2026) — never “₹ saved”; we cannot prove what would have been wasted. CO₂e is a 0–100% displacement scenario range (low bound is always 0.0 kg), computed from Poore, J. & Nemecek, T. (2018), Science 360(6392): 987–992, via Our World in Data (CC BY) — global cradle-to-retail averages, not India-specific. Factor coverage is shown with its denominator.

**Recipe scoring.** Hand-tuned urgency-weighted heuristic (+10 due today/overdue · +5 ≤2d · +2 ≤4d · +0.5 safe · +3 per match · −8 per missing required · −15 for the 5 most recently cooked). Weights are plausible, not empirically validated — a prototype heuristic, not a tested ranking algorithm.

**Notifications.** Local only. One per day maximum; fires only when an item is due; snoozed items are excluded; no guilt copy — ever.

## Limitations
Estimates, not measurements; global-mean factors (not India-specific); no validated users yet; quick-add is text search (no CV in demo unless spike passes); runtime never executed (no device/emulator; seeds unrun); **no APK built yet — A.10 requires the user's EAS login and quota**; weekly roll-up now live (outcomes-derived; weekly_summary table unused); rolling 7-day activity wired; outcome/cook writes are wired to the UI (stores called by every screen) but nothing has run on a phone; Tamil labels unreviewed; Gemini path untested and its key extractable from bundles; `POST_NOTIFICATIONS` now declared in `app.json` but never delivered on a device (prebuild/APK not re-run); license holder "RasOi contributors" (MIT) — team's final MIT vs Apache-2.0 call pending.

## Pilot & roadmap (post-hackathon)

**Pilot proposal (design in `green-shift-hacks/docs/design-thinking/`):** a 4–6 week controlled pilot — 10–20 households, weekly kg-of-avoidable-food-waste review, pre-registered baseline before any claim is made. No impact claim is made now; the app counts only what the household logs.
**Post-hackathon:** user validation interviews (H3 hypothesis check) · Tamil label review flip (`TAMIL_NAMES_VERIFIED`) · licensed FSSAI-aligned shelf-life dataset · optional on-device AI as a *measured* experiment only · export to CSV for the pilot.

## Screenshots

**None committed yet — they come from the release build on Day 4/5 (see `docs/E7-physical-test.md`).** The checklist asks for 4–6: onboarding · type-to-add · pantry (Use today) · cook tonight · impact · settings. No fabricated screenshots will be added.

## License
MIT (holder: RasOi contributors) — finalized 7 Dec 2026. The same MIT text is committed at the repo root (`LICENSE`) and at `RasOi/LICENSE`.
