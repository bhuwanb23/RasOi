# RasOi — Project Execution Master Plan

**Stored:** 6 December 2026 (Sunday) · **Source:** user-supplied "🏗️ RasOi — Project Execution Master Plan, Dec 6 → Dec 10" (received 6 Dec 2026) · the user designated this as **the final plan** — it replaces the earlier corrected roadmap, which was deleted from `plans/` on the user's instruction. The earlier roadmap remains only as preserved history under [notes/](../notes/raw-master-plan-2026-12-06.md).
**Status: not authorized for execution.** Storage of this plan is not approval to begin Phase A. Nothing herein authorizes code, builds or submission; work starts only when the user says so after the open decisions are settled (see Gate below).
**Working title:** "RasOi" — name undecided (open question; collision with existing "Rasoi Rani" flagged; confusion test not run).

> **Dec 6 → Dec 10 | 5 Days | ₹0 | One App, One Submission**
>
> Deadline reality check: **Thu 10 Dec 2026, 5:00 p.m. EST = Fri 11 Dec 2026, 3:30 a.m. IST.**
> At the time of storage: Sunday 6 Dec 2026, ~4.5 days remain. Internal submission target: **9 Dec (Wednesday)**, leaving buffer. Official close is verified against the [listing](https://green-shift-hacks.devpost.com/details/dates) before entry. "5 days" is the plan's span, not spare time.
> **₹0 caveat:** true only if — no paid assets, no cloud backend running in the demo path, no paid API quota needed at demo time, dev-build builds (Expo Go does **not** support the SDK-58 toolchain yet at release), and any EAS usage stays within the free tier (limits volatile; local Android SDK is the ₹0-safe path).

**Honesty labels (binding on every phase below and on anything shipped):**
- Money is **"value of food cooked from stock (est.)"** — never "₹ saved".
- Emissions are a **scenario estimate with a stated displacement assumption** (0–100%, default conservative) — never "CO₂e avoided (measured)".
- Every impact number shows its **denominator** ("8 of 11 scanned items used").
- Food logged ≠ food saved; whole-kitchen counting only.
- Shelf-life values are **conservative estimates**; FSSAI use-by outranks everything; the app never says food is safe/spoiled/fine to eat.
- **No withdrawn claims in code, screens, demo video, Devpost copy, screenshots or README** (ban-list: "88.6% mAP@50", "77% abandonment", "zero Indian prevention apps", "95%+ Android", "km not driven", "₹ saved", invented shelf-life multipliers, "10,000-user projections").
- Empty-build disclaimers stay in UI: "Not a food-safety tool · estimates — see Settings → Data sources".

---

## PHASE A: PROJECT SETUP

*Get the foundation rock solid before touching any feature.*

| # | Task | Notes (honesty/reality) |
|:--|:-----|:------------------------|
| A.1 | Expo project init (TypeScript template) | `npx create-expo-app --template default@sdk-58` ✓ verified stack (SDK 58 / RN 0.88 / React 19.3, Node 22) |
| A.2 | Folder structure & code organization | `app/` · `src/db · src/data · src/engine · src/components` — feature names match Phase-4 flow names |
| A.3 | Install dependencies | RN Paper ✓ · Navigation ✓ · SQLite (expo-sqlite) ✓ · Zustand+MMKV ✓ · TypeScript strict ✓ · **Cactus SDK: see Phase D — not a demo-path dependency** · Vision Camera only if the capture spike passes (see D.1) |
| A.4 | Navigation skeleton (Tab navigator + Stack navigators) | Tabs: Tonight · Pantry · Impact · Settings(gear) |
| A.5 | Theme setup (RN Paper; colors, typography, spacing) | Deep green primary; turmeric accent; MD3 type scale; tabular numerals for ₹ and dates |
| A.6 | SQLite schema creation (6 tables) | `inventory · outcomes · recipes · food_items · settings · meta` — corrected OWID factor column with source notes |
| A.7 | Seed data | 40–60 Tier-1 items (50 if time allows) with shelf-life by storage class + corrected CO₂e + ₹ est. price; **30 recipes**; OWID factor table (CC-BY, OWID-attributed) |
| A.8 | Zustand store setup | Session cache only; SQLite is the truth |
| A.9 | ~~Gemini API key config (.env setup)~~ | **Removed from demo path.** No cloud key in the repo, no key in the APK, demo works fully offline. Optional post-hackathon: user-supplied key in Settings, feature flagged "experimental". Nothing in `.env.example` but placeholders |
| A.10 | EAS Build config (eas.json, app.json) | Optional; free-tier limits volatile. ₹0-safe default: local Android SDK build → APK for the demo phone. Repo includes both paths; EAS documented as optional |

## PHASE B: SCREENS & UI

*Every screen built as a visual shell first, then connected to logic.*

| # | Screen | Notes |
|:--|:-------|:------|
| B.1 | Onboarding (3 slides → "Add your first ingredient" CTA) | Skippable; never re-shown; no accounts — says so on-screen |
| B.2 | Home / Dashboard (Use-soon queue + "Cook this first" card + Impact teaser) | Impact teaser shows denominator, no ₹-saved copy |
| B.3 | Scan screen | Camera view only if capture spike (D.1) passes on the demo phone; otherwise quick-add screen replaces it — **no demo-critical camera** |
| B.4 | Scan/Add Results screen (list → confirm/edit/remove → add to inventory) | Always available for both paths; "We think this is…" + tap-to-correct, never silent writes |
| B.5 | Inventory (full list, sorted by days-left, color-coded, swipe actions) | 🟢 >4d · 🟡 1–4d · 🔴 ≤0 — chip always carries "estimate" context |
| B.6 | Type-to-add screen | Replaces "confidence < 70%" framing — typing is a first-class path, never a "failure mode" |
| B.7 | Recipe suggestions ("Cook Tonight" + alternatives) | Urgency-weighted (C.2); shows which at-risk items each recipe uses |
| B.8 | Recipe detail (ingredients, steps, time, "what it uses") | Uses 30 pre-loaded recipes; no invented provenance |
| B.9 | Outcome logger (1-tap ✅ Used / 🧊 Frozen / 📦 Still have / 🗑️ Tossed) | + 5 s Undo; tossed asks nothing, guilt-free copy |
| B.10 | Impact dashboard | **Three labelled numbers only** (items used w/ denominator · value of food cooked ₹ (est.) · scenario CO₂e range) + weekly tally + cumulative + method footnote. **No "₹ saved", no km equivalents, no charts without source labels** |
| B.11 | Weekly summary (week breakdown + forgiving streak) | Streak optional P1; "rest days allowed", never punitive; cut if timeline slips |
| B.12 | Settings (notifications, storage prefs, data sources & licences, limitations) | Data-sources screen mandatory — OWID/Poore & Nemecek attribution lives here |
| B.13 | Empty states (no items · no recipe list · first run) | Designed, warm, no guilt |
| B.14 | Error states (no camera permission · scan failed · storage error) | Every error offers a working alternative (type-instead) |

## PHASE C: CORE LOGIC

*The engines that make RasOi actually work.*

| # | Logic module | Notes |
|:--|:-------------|:------|
| C.1 | Shelf-life engine | base shelf-life by storage class − age. **Invented summer ×0.7 / monsoon ×0.75 multipliers are excluded** (no source; withdrawn). Optional user toggle "monsoon? subtract a few days" — user-controlled, not a fake coefficient |
| C.2 | Recipe scoring | urgency-weighted: boost per at-risk ingredient (🔴/🟡), penalty per missing required; deterministic, explainable ("uses 2 expiring items"), shown to user. O(n·m) fine at seed scale. **Untested heuristic — described as such in README.** |
| C.3 | Impact calculator | Inputs: outcomes ⋈ inventory. Outputs: **(1) items used w/ denominator · (2) ₹ value of food used w/ per-item estimate + stated price-table basis · (3) scenario CO₂e as a 0–100% displacement range from the corrected OWID factors** — **no km equivalents, no "savings"** |
| C.4 | Outcome logging logic | write → recompute tallies; idempotent writes |
| C.5 | Inventory CRUD + expiry recompute | never auto-deletes; user confirms everything |
| C.6 | Recipe history (last 5 cooked; avoid immediate repeats) | |
| C.7 | Notifications | local-only (expo-notifications): daily 8:00 at-risk check (max 1/day, only if at-risk exists); optional Sunday clear-out (10:00); mute per item |
| C.8 | Weekly summary generator | aggregate outcomes → weekly view (no new table required; reuse outcomes query) |
| C.9 | Forgiving streak | optional P1; freeze day/rest week; no guilt resets. Cut first if the schedule slips |

## PHASE D: AI INTEGRATION

*The two AI components that make the magic happen* — stored as requested, with the verified reality attached to each task. **None of this is required for the demo path; the demo path is Capture-by-quick-add → Confirm → Suggest → Cook → log.**

| # | Task | Verified reality (6 Dec 2026) |
|:--|:-----|:------------------------------|
| D.1 | Cactus RN SDK + Mirage bundling | **Unverified in RN.** In-house test (4 Dec 2026): fridge illustration → generic "vegetables"; produce close-up → 14 overlapping "leaf" labels, watermark read as text; synthetic label OCR → "super"; ~2.4–3.3 s/image generic CPU vs vendor's claimed 74 ms (Galaxy S26 NPU, unverified). **Spike-gated:** half-day on the actual demo phone; needs ≥80% top-1 on our own 60-item controlled set or D.1–D.5 are cut entirely |
| D.2 | Capture → Mirage inference ("74ms on-device") | "74 ms" is a vendor flagship-NPU figure, not a measured result on any device we own; treat as marketing until measured. Battery/thermal risk on ₹10–15k Androids |
| D.3 | Mirage output → `food_items` mapping | Design stays valid **if** D.1 passes; parser must produce "We think this is…" + mandatory Confirm — never auto-adds |
| D.4 | OCR for packaged-food expiry dates | In-house OCR failed ("super"); Latin-script only; **no Indic support**. Build only after a hands-on pass on the demo phone; never safety-critical (dates are estimates; FSSAI use-by wins) |
| D.5 | Low-confidence handling | Rewritten as: Confirm screen is always the mechanism; quick-add is always one tap away. No threshold theater |
| D.6 | Gemini Flash recipe generation | Network + key + free-tier quota (unverified 2026 reality, quota cut earlier). **Offline demo must not depend on it.** If used post-hackathon: user key, "experimental" label, static JSON is always the fallback; ₹0 and offline promises survive |
| D.7 | Gemini fallback | In Tier 1 this **is** the feature: the 30-recipe static engine serves everyone, always. Gemini is additive experimentation only |

**Phase D rule (binding):** the submission video and Devpost story never claim Mirage works, never claim on-device benchmark numbers, never present Gemini as part of the demo. The airplane-mode shot in the video is the proof.

## PHASE E: POLISH

*The difference between a demo and a winning demo.*

| # | Task | Notes |
|:--|:-----|:------|
| E.1 | Loading states & skeletons | any beat > 300 ms |
| E.2 | Animations (scan pulse, counter tick-up, outcome celebration) | honor reduce-motion |
| E.3 | Haptics (scan result, outcome log) | |
| E.4 | Tamil food names | renamed stretch goal — post-hackathon if transliteration can't be reviewed properly; never machine-guessed strings in UI |
| E.5 | Edge cases (0 items · 50+ items · duplicate scan · no match · kill-mid-scan) | state must survive app kill; duplicates collapse by name+added-date |
| E.6 | Performance pass | SQLite indexes; list virtualization; bundle size noted in README |
| E.7 | Full manual test on physical Android | ₹10–15k class target; airplane-mode run recorded |
| E.8 | Food-safety audit | All dates labelled estimates; disclaimers in Impact/Settings/every date chip; **qualified human sign-off or all date copy degrades to "estimate only — when in doubt, discard"** |

## PHASE F: SHIP

*Submit a winner, not just a project.*

| # | Task | Notes |
|:--|:-----|:------|
| F.1 | Demo video script | hook → problem → quick-add demo (or spike-passed capture) → three labelled numbers → vision & limits (≤2 min); cites FWIR 2024 + NABCONS; no invented stats |
| F.2 | Record on physical device | airplane mode visible on camera; backup take |
| F.3 | Edit | captions; license-clean audio (Pixabay) or none; H.264 1080p |
| F.4 | Devpost story (10 sections) | evidence-pointers per section; limitations section mandatory |
| F.5 | GitHub repo | tag `v1.0.0-hackathon`; `.env.example` (placeholders only); README + architecture diagram + **data sources & licences table** + **limitations**; license MIT or Apache-2.0 — **user's call** |
| F.6 | README | setup (dev build note), architecture, verified stack, limitations, pilot/roadmap |
| F.7 | Screenshots & visuals | 4–6 real screenshots + architecture diagram + impact infographic (three labelled numbers) |
| F.8 | Submission form | team ≤4 (user's call — open); built-with tags; links |
| F.9 | Pre-submit checklist | video plays incognito · repo public · team members added · **ban-phrase grep returns nothing** ("88.6", "77%", "zero Indian", "₹ saved", "km", "95% Android") · limitations present · licence line · submission confirmed |
| F.10 | SUBMIT | **Thu 10 Dec 2026, 5:00 p.m. EST = Fri 11 Dec, 3:30 a.m. IST** (target Wed 9 Dec) |

## DAY-BY-DAY MAP (corrected — Dec 2026)

| Day | Date | Real weekday | Phases |
|:----|:-----|:-------------|:-------|
| Day 0 | Dec 4–5 | Fri–Sat | Decisions owed (below); plan stored 6 Dec |
| Day 1 | Dec 6 | **Sunday** | A (setup) + B (all screens, shells) |
| Day 2 | Dec 7 | Monday | C (core logic) |
| Day 3 | Dec 8 | Tuesday | D (only spike-gated items; otherwise polish) |
| Day 4 | Dec 9 | Wednesday | E (polish + device test) → **internal submission** |
| Day 5 | Dec 10 | Thursday | F (ship; hard close 5:00 p.m. EST) |

## DEPENDENCY CHAIN

```
A Setup → B Screens → C Logic → D (spike-gated, optional) → E Polish → F Ship
                        ↘ D cut → E starts after C (saves a day)
```

## QUICK REFERENCE

```
A → Setup   B → Screens   C → Logic   D → Capture intelligence (spike-gated, optional)   E → Polish   F → Ship
```

Six phases. ~50 tasks. One honest app. **Still gated** — see below.

---

## THE GATE (unchanged)

This plan existing ≠ permission to execute. To open Phase A the user must:

1. Settle the seven decisions (audience · location · scope · interviews · safety reviewer · name · solo/team) — see [03-final-concept.md §8/§9](../docs/design-thinking/03-final-concept.md); and
2. Say **"authorize Prototype"** (for Phase A/B work) or "authorize Build" (if that is the intent), explicitly.

## APPENDIX — honesty corrections applied to the supplied plan (6 Dec 2026)

Applied so that the stored plan cannot be mistaken for verified fact. **Structure, phases, task IDs and day map are the user's; the following claims were corrected in place:**

1. Calendar: Dec 6 = **Sunday**, Dec 10 = **Thursday** (supplied text said Sat/Tue/Wed); ~4.5 days remain; 9 Dec internal target added.
2. "74ms on-device" reframed as vendor claim (Galaxy S26 NPU), never a measured fact; in-house CPU measurement was ~2.4–3.3 s.
3. Phase D re-scoped: Mirage/Cactus never demo-critical; D.1–D.5 only via a ≥80% half-day spike on the demo phone; D.4 OCR requires measured hands-on pass first; **no Mirage in the camera→inventory demo path by default.**
4. Gemini (A.9, D.6, D.7) removed from the demo path (no key, offline default, static 30-recipe engine is the fallback in code *and* UI copy).
5. C.1: invented "tropical/seasonal multipliers" excluded (no source; withdrawn 8 Dec era); storage-class flat table only; monsoon toggle is user-controlled.
6. C.3/B.10: **"km equivalent" deleted**; **"₹ saved" deleted** → "value of food cooked from stock (est.)"; emissions shown as labelled 0–100% displacement scenario from corrected OWID factors; denominators mandatory.
7. B.6/D.5: "confidence < 70% fallback" reframed — quick-add is a first-class path, not an error state.
8. E.4 Tamil labels demoted to reviewed-stretch; B.11/C.9 streak kept optional and non-punitive.
9. A.9 `.env`: no secrets in repo; placeholders only. A.10: ₹0 caveat — EAS free-tier limits; local Android SDK is the ₹0-safe path; Expo Go ≠ SDK 58 at release.
10. F.10: deadline fixed — Thu 10 Dec, 5:00 p.m. EST = Fri 11 Dec, 3:30 a.m. IST.
11. F.9: ban-phrase grep added (withdrawn claims cannot ship in submission material).
12. F.5: license left as user's choice (MIT *or* Apache-2.0).
13. Name "RasOi" marked as **undecided working title** (Rasoi Rani collision unresolved) throughout.
14. Retention/streak metrics remain **declared-unvalidated hypotheses**; no screen, README or Devpost copy may present streaks, ₹ or CO₂e as results before a pilot.
15. "5 days ₹0" header retained as the plan's banner, qualified by the deadline note above.

**What was NOT changed:** the phase structure, all task IDs and ordering intent, the 5-day span, ₹0/offline ethos, 30-recipe seed, SQLite schema scope, onboarding/inventory/impact/outcome screens, the demo-video storyline, the pre-submit checklist.

**Still withdrawn / never to appear anywhere:** 88.6% mAP@50; IndianFoodNet30-as-produce-detection; 77% abandonment; "zero Indian prevention apps"; "95%+ Android"; 1→10,000-user scaling projections; "tropical ×0.7/×0.75" multipliers; "km not driven"; "₹ saved".
