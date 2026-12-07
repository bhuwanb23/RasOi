# F.4 — Devpost submission story (DRAFT) — 10 sections, evidence pointers only

**Status: draft for user review. Every claim below is tagged with where its evidence lives; anything with `[USER]` needs you. No statistic in this file may ship unverified — ban-phrase grep (F.9) applies to this file before submission.**

---

## 1. Inspiration
Indian households buy for recipes, then improvise — and the forgotten coriander quietly dies in the crisper. The problem is documented: UNEP's Food Waste Index Report 2024 estimates ≈78.2 million tonnes of household food waste in India each year (2022, 55 kg per person per year, medium confidence) — yet nobody tells a family *which* ingredient in their fridge to use tonight. We wanted a kitchen-scale tool, not another "reduce waste" poster: something that watches the freshness clock so a family doesn't have to. Deliberately small, local, honest — no accounts, no cloud, no guilt.
`[USER]` one personal beat from your kitchen or interviews (design-thinking notes mention interviews were planned — insert one real observation, never invented).

PER THE VERIFIED PAGE 7 DEC 2026: the hackathon publishes exactly one criterion (Environmental Impact) and requires a complete Devpost page — story, team members, demo video or walkthrough, source code or clear build instructions. Eligibility: students only. Deadline 10 Dec 2026 17:00 EST = 11 Dec 03:30 IST.

## 2. What it does
RasOi (ரசோய் — "kitchen" + web) is an offline-first Android app: type-to-add your groceries with storage-class shelf-life estimates; a "Use Soon" urgency queue; Cook Tonight — one of 30 curated South Indian recipes ranked to consume what's expiring first; one-tap outcome logging (used / frozen / tossed) with 5-second UNDO; and an Impact screen reporting exactly three labelled numbers: items used (of tracked), value of food cooked from stock `(est.)`, and a 0–100% CO₂e displacement **scenario range** `(est.)`. Tossed items log nothing but themselves — no guilt copy anywhere.
Evidence: screens b/plan (Phase B) · E.6 SectionList performance hygiene · E.7 device script.

## 3. How we built it
- Docs: 16 generated technical figures in `docs/diagrams/` (FIG 01–16; `scripts/generate-diagrams.py`) and a full manual QA program in `docs/manual/` (compliance matrix, device test program, failure injection, Devpost form checklist).
- **Stack (shipped):** Expo SDK 58 · React Native 0.88.1 · expo-router · Zustand · SQLite (expo-sqlite, WAL; `PRAGMA user_version = 7`, v1→v7 migrations) · react-native-mmkv (prefs) · react-native-paper MD3 (Kitchen Herb + Warm Turmeric).
- **Architecture:** screens → Zustand stores → deterministic TypeScript engines (shelf-life table, urgency-weighted scoring, impact calculator) → SQLite with BEGIN/COMMIT transactions. Airplane-mode safe, verified by design + Test 7.
- **AI posture:** the Gemini "Ask AI" card exists but is `isGeminiEnabled() = false` by default — never called automatically, never in the demo, clearly labelled "not verified by a chef"; the product works entirely offline.
- **Verification harness:** `npm run verify:phase-c` (score/impact/engine assertions + real-SQLite write paths — ALL GREEN 7 Dec 2026), `verify:phase-d` (ALL GREEN), `tsc --noEmit` (clean), Metro `expo export --platform android` — exit 0, android bundle 5.7 MB (7 Dec 2026, see `decision-log.md`). **On-device:** see limitations.
- Data: 50-item seed (storage-class shelf-life defaults, ₹ Dec-2026 estimates) + 30 curated recipes, seeded transactionally with a meta audit row. Tamil search keys hidden until human review signs off.

## 4. Challenges we ran into
- **Honesty vs. product pull.** Every number begged to become marketing. Resolution: absolute labels — "(est.)" on dates, ₹ as "value of food cooked (est.)", CO₂e as a 0–100% scenario from Poore & Nemecek (2018) via OWID (CC BY), denominators always shown, "₹ saved" banned app-wide (grep-verified).
- **Shelf-life subjectivity.** No defensible India-specific public dataset; we chose storage-class defaults + user-adjustable caution (−1/−2 days) + optional user-confirmed ×1.1–1.5 tip multipliers, disclosed wherever applied. No fictional Madurai multipliers (withdrawn — no source).
- **Tamil names.** No Tamil speaker reviewed the 50 labels in time; spec's removal branch executed (`TAMIL_NAMES_VERIFIED=false`) — Tamil hidden, Tamil search kept, flip = one line after review.
- **AI honesty.** A Mirage (on-device vision) spike failed in-house (OCR read "super", produce unidentified). Shipped anyway-but-flagged off: no camera, no fake detection, demo uses type-to-add.
- **Date-math across storage methods** — expiry recomputes from original `added_date`, never "today + N".

## 5. Accomplishments we're proud of
- A waste tool that never assumes the user is wrong — tossed is grey, snackbars apologize, nothing is red.
- Completable in 2 minutes start-to-finish with zero data leaving the phone.
- Every estimate machine-checked by our own harness: duplicate-add detection, outcome idempotency (`alreadyLogged`), atomic outcome writes, UNDO within 5 s.
- A submission we can defend line-by-line (decision-log + this document).

## 6. What we learned
- Small, verified, labelled beats large and plausible. "When in doubt, discard" is copywriting, not a disclaimer.
- Indian retail pricing is a guess with a date on it — label it, date it, don't defend it.
- Constraint discipline (offline, no accounts) makes the product *better*, not thinner.

## 7. What's next
`[USER]` Post-hackathon pilot design: 10–20 households, 4–6 weeks, pre-registered comparison against a no-app baseline (design docs exist in the repo). Tamil label review flip. Real ₹/kg exposure from purchases instead of estimates. CSV export.

## 8. Built with
Expo, React Native, TypeScript, expo-router, expo-sqlite, Zustand, react-native-mmkv, react-native-paper, react-native-gesture-handler/reanimated, expo-notifications, expo-haptics, EAS (release build). Backend: none — deliberately.

## 9. Links
- Repo: `[USER]` public GitHub URL
- Video: `[USER]` YouTube/Devpost video URL (unlisted)
- `[USER]` EAS APK link if attachable
-Judging: single published criterion — Environmental Impact (no tracks in this hackathon)

## 10. Limitations (mandatory, not boilerplate)
Estimates, not measurements; no validated users yet; not a food-safety tool — **FSSAI use-by outranks this app; when in doubt, discard.** CO₂e factors are global means (not India-specific); prices are Dec-2026 mid-range retail estimates (not live, not your bill); 50 food items only; cooked dishes excluded from CO₂e; no APK on this page has run on hardware unless the release build attached says it does (see `decision-log.md`: device tests pending Day 4; notification delivery unverified); zero of this has been peer-reviewed or field-tested; the app does not reduce a kilogram of waste by existing.

---

### Ban-phrase checklist for THIS file (run before F.10)
[ ] "88.6" [ ] "77%" [ ] "zero Indian" [ ] "₹ saved" [ ] "km" [ ] "95% Android" [ ] "74 ms" [ ] "still fresh" [ ] "safe to eat" [ ]

### Ship blockers from this draft
1. `[USER]` repo + video links (F.5 push after license call: MIT vs Apache-2.0 — README says MIT today; LICENSE file = MIT; decision log still lists it pending your call)
2. ~~`[USER]` insert verified FWIR 2024 figure~~ — VERIFIED 7 Dec 2026: UNEP FWIR 2024 ≈78.2 Mt household food waste in India (2022), 55 kg/capita/yr, medium confidence (Appendix pp. country estimates; see Earth5R/TOI/Hindu coverage). Insert with citation, not paraphrase.
3. `[USER]` one real personal beat for §1
4. `[USER]` license call → then `git tag` aligns; E.7 device run must close before §2/§4 phrasing is finalized
