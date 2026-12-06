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

## Hourly plan (hard boundaries)
- **08:00–08:45 — SDK reality check.** Read the actual `cactus-react-native` docs/README at the installed version (npm view cactus-react-native versions; repo README; example app). Answer in writing: (a) can the package load Mirage (`.cact` weights / HF Cactus-Compute repo), and HOW? (b) what is the real init/signature for image inference? (c) does it need NPU ("Pro"), and does our phone have one supported by the SDK? If the answer to (a) is **no**: stop; gate 3 fails; jump to "Cut decision" below. Do not burn the window trying to force it.
- **08:45–09:30 — Install + build.** In the throwaway spike branch (NOT master; `spike/d1-mirage` off latest master `5df4046`): `npx expo install cactus-react-native react-native-nitro-modules` → `npx expo prebuild` → `eas build --profile development --platform android` (internal APK to the demo phone). **Gate 1** (install & build succeeds) is decided here — if prebuild or EAS fails twice, cut.
- **09:30–10:00 — initModel() on the phone.** `initModel()` (or the real API from 08:45) resolves; record wall-clock cold start, free memory before/after, OS kills/OOM (logcat). **Gate 2.**
- **10:00–10:30 — One image end-to-end.** Run Mirage on 3 sample photos. **Gate 3** (≥1 image returns a structured response without crash).
- **10:30–11:15 — Controlled set, 60 images.** Run each; log label, confidence, latency in the CSV; time every image; score top-1 per the rubric. **Gates 4 (≥48/60 top-1 incl. multi-item ≥50% rule) and 5 (<5 s each; 10 timed samples) decided here.**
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
