# D.1 — Mirage (cactus-react-native) spike runbook
**When:** 8 Dec 2026 (Day 3), 08:00–12:00 IST. **Hard cap 4 h. Hard stop at 12:00. Pass/fail by noon — no exceptions, no "almost".**
**Where:** the actual demo phone (the one used for the submission video). Not a dev machine. Not an emulator.
**Status:** NOT STARTED. This runbook is preparation only — no package installed, no `mirageService.ts` exists, no Mirage/Cactus code anywhere in RasOi. Tier 2 ships only if **all six gates pass**; any single gate fails ⇒ **D.1–D.5 cut entirely**: camera tab stays B.6 quick-add, `CAMERA_AVAILABLE=false`, demo never mentions vision AI. Tier 1 ships regardless.
**Today's date:** 6 Dec 2026. Deadline: 10 Dec 2026, 5:00 p.m. EST = 11 Dec, 3:30 a.m. IST.

---

## Binding rules (apply for the whole Phase D)
1. The submission video + Devpost must never claim Mirage works on-device, never cite vendor benchmark numbers as measured results, and never present Gemini as part of the core demo flow.
2. The airplane-mode shot in the demo is the proof RasOi works without AI.
3. D.1–D.5 exist only if the spike passes. D.6–D.7 (if supplied) treat Gemini as additive experimentation over the always-static engine. If spike fails: zero change to the submission.

## Verified vs unverified as of 6 Dec 2026 (re-check on the phone)
| Claim | Source | Status |
|---|---|---|
| Mirage: 51.3M params, ~22 MB (21.6 MB), 2-bit | Cactus blog, 6 Nov 2026 | vendor claim — NOT measured on our phone |
| 74 ms NPU / **107 ms CPU** on Galaxy S26 | Cactus blog | **vendor, S26-only** — our phone is not an S26 |
| English, German, French, Spanish, Italian, Dutch, Polish only — **no Indic language** | Cactus blog | supported languages verified from blog; Indian-produce label quality unknown |
| Python API `cactus.Mirage()`, `describe(photo, sections=["objects","text"])` | Cactus blog | **Python, not RN** — irrelevant to the RN spike except as API shape reference |
| Engine binaries: `android-arm64` `cactus`, `libcactus.a`, `cactus.h` (release v4.0.0) | HF `Cactus-Compute/cactus` | exists on paper; NOT downloaded/verified |
| npm `cactus-react-native` + `react-native-nitro-modules`; examples use `CactusLM`/`useCactusLM`, vision = `images[]` in a message, model `lfm2-vl-450m`, int4/int8 + `pro: NPU` | npm/GitHub/blog roundup | **SDK surface for Mirage specifically NOT confirmed — first spike task** |
| `initCactusModel({ modelPath:'mirage', quantization:'2bit' })` (spec's best-guess scaffold) | user's D.1 spec | **best-guess only — likely wrong API shape, do not copy blindly** |
| Cold start, memory, OOM, FPS, thermal on our demo phone | — | unknown — measure |
| In-house CPU figure 2.4–3.3 s/image (4 Dec, generic CPU, **not** the demo phone) | prior experiment | measured, but on generic CPU — likely **not** representative; re-measure on device |
| Our earlier fridge-photo test 4 Dec: produce close-ups → 14 overlapping “leaf” labels; fridge illustration → generic “vegetables”; synthetic label → “super” | prior experiment | **FAILED the spirit of the gate already** — treat as red flag for gate 4 |

## What the controlled test set is
`D1-controlled-test-set.csv` in this folder: 60 numbered images (2 conditions × categories). Shoot it BEFORE the spike (same phone, same camera app, ambient kitchen light, single items, as-purchased conditions). Print the CSV; score on it during the 4 h window.

## What is ALREADY DONE (6 Dec 2026, branch spike/d1-mirage, commit 1956db5)
- cactus-react-native@1.13.1 + react-native-nitro-modules@0.37.2 installed (--legacy-peer-deps; cactus wants nitro ^0.33.9 vs vision-camera >=0.37.2 — runtime compat UNKNOWN).
- **RN registry cannot serve Mirage** (HF repo ships only mirage.cact; SDK requires weights/*-int4.zip AND *-int8.zip siblings). **Local-path init works by design** (`new CactusLM({ model: 'file:///abs/mirage.cact' })`; download() no-ops; init() → native cactus.init(path)) — implemented.
- `mirage.cact` size verified via HEAD: **21,611,043 B ≈ 20.6 MiB** (vendor 22 MB plausible, now measured-ish: file size, not RAM).
- Files written & committed: mirageService.ts / mirageParse.ts / foodMapper.ts / captureAndAnalyze.ts; CameraVariant wired with analyzing/failed phases; `npm run verify:phase-d` ALL GREEN (pure logic).
- `expo prebuild --platform android --no-install` exit 0 on the branch. APK build/device RUN NEVER HAPPENED — gates 1–6 all undecided.
- Harm found & fixed during dev: fuzzy matcher mapped 'leaf' → 'curry leaves' (false item); direction reversed-rejected; generic labels now unmappable. IN-HOUSE 4 DEC QC OBSERVATIONS REMAIN THE BIGGEST QUALITY RISK (128×128 SDK resize).
- Sideload model on the demo phone: download mirage.cact once via `downloadMirageModel()` (__DEV__ helper, HF URL) OR pre-stage at documentDirectory/mirage/mirage.cact. Demo/APK does NOT bundle it.

## Files now on spike/d1-mirage (all UNVERIFIED until the gate run)
- D.1: mirageService.ts (local-path CactusLM; DEV downloadMirageModel via HF), mirageParse.ts (pure parser)
- D.2: captureAndAnalyze.ts + CameraVariant (viewfinder/analyzing/failed; 10 s auto-cancel; Cancel→type-instead)
- D.3: foodMapper.ts (slug-keyed dictionary; exact/alias/fuzzy ×0.8; generics unmapped)
- D.4: dateParser.ts (pure; wired behind extractDates; NO UI; built ONLY if real-package OCR passes in the spike)
- D.5: scan-results + ScanResultItem (confirmed = exact && conf ≥ 0.5; uncertain = fuzzy/alias or weak exact; ≤3 seed-similar suggestions; "None of these → type it" escape hatch)
- verify:phase-d = execution proof of parsing/mapping/regen only (ALL GREEN). Mirage quality UNTESTABLE without this phone.
- Extra spike-day step for D.4: shoot 5 REAL packaged-food photos (masala/sugar/rusk/tea/oil) and confirm ≥3 yield parseable dates; if not, D.4 is skipped entirely (no mention, no UI).

## D.6/D.7 status (6 Dec, coded — all flags OFF)
- aiConfig.ts: mirage/gemini/ocr ALL false by default; flips are in-code one-liners, never UI/env/remote-config.
- Gemini (D.6): needs a real key in git-ignored .env (GEMINI_API_KEY=... at https://aistudio.google.com/apikey) + ONE verified live call before geminiEnabled flips. Then, on the demo phone only, the B.7 card renders; tap → generate → inline UNVERIFIED recipe; 1 call/5 min, ≤3/session, ≤10/day; 24 h cache (schema v6, ai_recipe_cache).
- If the key cannot be verified: leave geminiEnabled=false, card never shows, Devpost mentions Gemini under "What's Next" only, with the spec's exact honest wording (no "generates recipes" in What It Does).
- D.7 = the architecture, not a file: the airplane-mode demo shot (status-bar airplane icon → add items → Use Soon Queue → Cook This First → I cooked this! → Impact Dashboard) is the one video step only the user can record. Target the same take as the main demo.
- Devpost "What's Next" paragraph (from spec): "We're experimenting with AI-generated recipes via Gemini Flash. In the current build, this requires an internet connection and uses our API key. For a production version, users would bring their own API key, and the feature would be clearly labeled as 'experimental — AI-generated, not verified.' The 30 built-in South Indian recipes work offline and are always the primary experience."

## Hourly plan (hard boundaries)
- **08:00–08:45 — SDK reality check.** Read the actual `cactus-react-native` docs/README at the installed version (npm view cactus-react-native versions; repo README; example app). Answer in writing: (a) can the package load Mirage (`.cact` weights / HF Cactus-Compute repo), and HOW? (b) what is the real init/signature for image inference? (c) does it need NPU ("Pro"), and does our phone have one supported by the SDK? If the answer to (a) is **no**: stop; gate 3 fails; jump to "Cut decision" below. Do not burn the window trying to force it.
- **08:45–09:30 — Install + build.** In the throwaway spike branch (NOT master; `spike/d1-mirage` off latest master `5df4046`): `npx expo install cactus-react-native react-native-nitro-modules` → `npx expo prebuild` → `eas build --profile development --platform android` (internal APK to the demo phone). **Gate 1** (install & build succeeds) is decided here — if prebuild or EAS fails twice, cut.
- **09:30–10:00 — initModel() on the phone.** `initModel()` (or the real API from 08:45) resolves; record wall-clock cold start, free memory before/after, OS kills/OOM (logcat). **Gate 2.**
- **10:00–10:30 — One image end-to-end.** Run Mirage on 3 sample photos. **Gate 3** (≥1 image returns a structured response without crash).
- **10:30–11:15 — Controlled set, 60 images.** Run each; log RAW labels, confidence, latency in a CSV `D1-label-log.csv` (columns: `id,raw_labels,assigned_slug,notes`) — this log is the source of the D.3 mapper dictionary; never hand-write mappings for labels Mirage never emitted. Time every image; score top-1 per the rubric. **Gates 4 (≥48/60 top-1 incl. multi-item ≥50% rule) and 5 (<5 s each; 10 timed samples) decided here.**
- **11:15–11:45 — Thermal/stability.** 5 consecutive inferences; record battery temp delta & any throttle/warning; run `verify:phase-c` on master remains green (spike branch untouched).
- **11:45–12:00 — Decision (hard stop at 12:00).** Fill the gate table below. If any gate failed ⇒ cut Tier 2, delete the spike branch, keep camera tab as B.6, update decision-log + Tier-1 docs only. If all passed ⇒ schedule the Phase D.2+ integration work (NOT started by this runbook), update Tier-2 plan.

## Gate checklist (record actuals)
- [ ] Gate 1 — `cactus-react-native` + `react-native-nitro-modules` install & `expo prebuild` + EAS build → PASS/FAIL: ______
- [ ] Gate 2 — initModel resolves on demo phone; cold start ______ s; peak RAM ______ MB; OOM? ______ → PASS/FAIL: ______
- [ ] Gate 3 — ≥1 image structured response, no crash: ______ → PASS/FAIL: ______
- [ ] Gate 4 — top-1 correct ______/60 (need ≥48): PASS/FAIL: ______
- [ ] Gate 5 — 10-image timing, max ______ s (need <5 s each): PASS/FAIL: ______
- [ ] Gate 6 — 5 consecutive inferences, no throttle; temp ______→______ °C: PASS/FAIL: ______

## Cut decision (any gate = FAIL)
1. `git checkout master && git branch -D spike/d1-mirage` (spike branch never merges).
2. Delete any Cactus/Mirage code — including any `src/lib/ai/mirageService.ts` the spike created.
3. Camera tab remains B.6 quick-add; `CAMERA_AVAILABLE=false` stays (it never flips without ALL gates passing).
4. Update green-shift-hacks decision-log: "D.1 spike failed at gate N — Tier 2 CUT; Tier 1 ships unchanged."
5. Demo video + Devpost: no mention of Mirage. APK stays Tier 1. Date remains 10 Dec 2026 17:00 EST.

## Do not (standing)
- Do not build `mirageService.ts` before gates 1–3 pass — and never merge it outside the spike branch until ALL six gates pass.
- Do not add Mirage as a dependency on master for "just trying it".
- Do not claim the model works, is fast, or is accurate — in code comments, README, video, Devpost, or the decision-log — until measured on the demo phone with the gate table filled in.
- Do not skip the 60-image set and call gate 4 from a handful of photos.
- Do not let the spike outcome or literature outweigh FSSAI guidance in user-facing copy. Tier 2 changes nothing about honesty rules.
