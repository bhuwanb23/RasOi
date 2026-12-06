# RasOi (working title)

> **Use it first.** Cook what's expiring, see honest numbers, keep your data on your phone.
> Green Shift Hacks submission — deadline Thu 10 Dec 2026, 5:00 p.m. EST = Fri 11 Dec, 3:30 a.m. IST.
> Working title only; the name is undecided.

**Status (6 Dec 2026): Phase A scaffolded — A.1–A.10 per the user's supplied specs (corrected inline wherever they contradicted verified reality). A.1–A.3, A.5–A.9 verified only to the typecheck/prebuild level; A.10's APK build requires the user's EAS account and has NOT been run. Phases B–F not started. Nothing has been shown to users; no demo exists. Never run on a device or emulator.**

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
npm install
npx expo prebuild     # generates android/ and ios/ (git-ignored)
npx expo run:android  # development build — Expo Go CANNOT run this app
```

Quality gates (all passing 6 Dec 2026): `npm run typecheck` · `npx expo prebuild --platform android --no-install` · seed/reference validation (50 items, 30 recipes, all refs resolve, CO₂e categories in the verified OWID extract).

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
- **`eas-cli` installed project-local** (28.2.0) as a devDependency — the spec's `npm install -g` could not run (no global write permission here); `npx eas …` works and the lockfile now pins it. **Node 20.20.2** prints a deprecation warning — Node ≥ 22.13 required, as with the SDK.
- **Not done by the assistant (requires the user):** `npx eas login` (interactive, your Expo account) and `eas init` (writes `extra.eas.projectId`), then `npx eas build --platform android --profile development`. **Phase A.10's checklist item “builds an APK” is therefore NOT verified** — free-tier quotas are yours to spend.
- Prebuild re-verified after the config change (`--platform android --no-install`, exit 0; `android/` deleted after verification). Manifest inspected: **no CAMERA**; `POST_NOTIFICATIONS` also absent — expo-notifications' scheduler (Phase C) must confirm it is added before any notification can post on Android 13+. Logged as an open item.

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

## Limitations
Estimates, not measurements; global-mean factors (not India-specific); no validated users yet; quick-add is text search (no CV in demo unless spike passes); runtime never executed (no device/emulator); seeds unrun; **no APK built yet — A.10 requires the user's EAS login and quota**; streaks/weekly chart are Phase-C placeholders; weekly_summary/recipe_history are empty until Phase C; Tamil labels unreviewed; Gemini path untested and its key extractable from bundles; `POST_NOTIFICATIONS` absent from the prebuilt manifest (Phase C check); license holder "RasOi contributors" (MIT) — team's final MIT vs Apache-2.0 call pending.

## License
MIT (holder: RasOi contributors). Final choice before submission is the team's.
