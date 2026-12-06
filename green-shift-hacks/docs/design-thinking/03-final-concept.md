# The Final Concept — synthesized 4 December 2026 (Phase 3 convergence)

**Phase:** Ideate (DT-3) output — **not** Prototype, not a build plan authorization.
**Status:** A synthesis of everything this project has seen: the user's proposed AI cooking-companion workflow; the two supplied AI drafts (withdrawn); the verified 2026 competitor landscape; the in-house Mirage test; and the Empathize/Define research. It chooses **one** recommended direction, states what rests on evidence vs hypothesis, and lists what the user must still decide. **Accepting this document is not authorization to build.** That instruction has to come in your own words.

---

## 1. The idea in one breath

> **RasOi (working title, provisional)** — *your kitchen's use-it-first companion.*
> **See what's in the kitchen → fix the list in seconds → cook what's going off tonight → see what you actually used.**

It is not a recipe app, not a pantry tracker, not a calorie counter and not a barcode scanner. It is a **decision-moment intervention**: it answers “what should I cook right now from what is already here?” and then closes the loop with one tap (“used / froze / tossed”). The recipe is the intervention; the tracker is just memory.

## 2. The honest ledger — what stands on evidence vs hypothesis

| We can say, with sourcing | Status |
|---|---|
| The problem class is real in India: UNEP FWIR 2024 estimates India's household food waste at ≈ 78.2 Mt (~55 kg/person/yr, medium confidence, including inedible parts). [Tasks 2, 6; Synthesis] | Evidence, medium confidence |
| No validated Indian household case exists *for any product* — including ours. No interviews, no hands-on competitor tests, no local observation has happened. | **Gap** |
| The category is occupied globally **and in India**, and impact dashboards are table stakes elsewhere: Rasoi Rani, FreshBoard, My Pantry, PantryPal, Pantrio, Saveful-India (March 2026, AAHAR 2026), GastroScan and Eatvora (impact dashboards, household sharing). No uniqueness claim is available. [Task 1, two passes] | Verified 4 Dec 2026 |
| Recognition of loose Indian produce has **no public benchmark**. IndianFoodNet30/Khana/239-class results are cooked-dish classification (~87–97% top-1 in closed sets), not raw fridge detection. **Mirage, run in-house today, failed** on labels and produce photos. | Verified by our own test |
| Use-it-up interventions show short-term effects (self-reported, fading at follow-up); nudges have small-context-dependent effects (meta-analysis 0.38 SD; not 38%). | Evidence with limits |
| Food safety needs jurisdiction-specific care (FSSAI best-before vs use-by); **no qualified review has been done.** | **Gap** |
| The counterfactual behind any impact number (“food used = food that would otherwise be binned?”) is unanswerable without a baseline comparison. | Method requirement |
| A 4–6-week controlled pilot is the credible impact design and falls **after** the 10 Dec deadline. | Fact |

**Translation:** the winning asset this project owns is not technology. It is a *coherent, honest, India-shaped* concept with disciplined claims — and nobody can out-verify us in six days. That is the entire moat available, and it is enough for a judging panel whose sole criterion is Environmental Impact measured by clarity.

## 3. The one flow that matters (and every edge of it)

**Capture → Confirm → Suggest → Cook → Close** (~5 steps, under 2 minutes):

1. **Capture** — user photographs the fridge/shelf or types ("cor" → *coriander, ~50g*). Curated 40–60-item Indian set (vegetables: tomato, onion, coriander/malli, curry leaves, green chilli, drumstick, brinjal, bhindi, spinach/palak, cabbage, carrot, beans, beetroot, pumpkin, raw banana, coconut; staples: rice, dal, eggs, milk, curd, atta, oil, bread, idli/dosa batter; cooked: sambar, rasam, dal, poriyal, kootu). *Demo capture uses controlled photographs, labelled as such; quick-add is primary.*
2. **Confirm** — “We see: tomatoes, coriander, dal, rice. Add / remove / adjust quantities.” **This step is the product.** Correction cost ≤ 3 taps/item and ≤ 90 s is the D5 threshold, and accuracy is reported through it — never claimed as a model score.
3. **Suggest** — a 30-dish South Indian use-it-up set, ranked by urgency × match (`Σ 1/days_remaining`), always ≥1 dish using the most urgent item; every dish plausible for a real kitchen (equipment, time ≤ 30 min, budget, veg-forward).
4. **Cook** — concise guidance; approximate quantities; optional substitutions; **never** safety-certification language.
5. **Close** — one tap: ✅ Used / 🧊 Frozen / 🔄 Still have / 🗑️ Tossed → weekly tally (“8 of 11 logged items used”). **Numbers shown are labelled** (see §6). Punitive streaks, leaderboards, guilt copy: excluded on principle.

**Framer C4:** the product sells a **weekly “clear-out”** (Sunday 10 a.m.), not a daily chore — matches Indian kitchen rhythms and the evidence that burden kills retention. C2 (no-app "use-it-first card") exists alongside as the zero-cost install path and as the honest control for any user test. C3 (shared-kitchen boards) and C6 (shop-first right-sizing) are out of the demo; future scope, spoken never shown.

## 4. What we cut — permanently or until evidence changes

| Cut | Because |
|---|---|
| Mirage / Cactus as pipeline foundation | In-house test: OCR read “FRESH MILK” as “super”; produce unidentifiable (“leaves”); Latin-script-only OCR; no Indic support; no public benchmark; flagship-NPU latency, not mid-range. [Ideate §15] |
| “YOLOv8 88.6% mAP@50”, “2,000 categories offline”, BiteLens/FreshTrack | Untraceable or nonexistent; excluded from all materials. |
| Gemini (or any cloud model) in the demo path | Demo must run airplane-mode; curated JSON beats a rate-limited key you don't control. Post-hackathon optional, user's own key only. |
| Supabase / auth / backend / login | Local-first wins: zero latency, zero cost, zero data leaves the phone, smaller failure surface. Mumbai region tie/break moot. |
| Real-time VisionCamera frame processors (v5) | v5/TFLite integration partly private; unnecessary for Tier 1; complexity kills six-day builds. |
| Shared Kitchen in the demo | Multi-user consent dynamics; can't be shown honestly solo; future scope only. |
| "77% abandon" / "₹ saved = price × kg" / "CO₂e avoided per recipe" / "1,000 users → 50,000 trees" / "3+1 RCT recipe structure" / "₹ first, then CO₂" framing | Withdrawn; each repeated a withdrawn claim or invented causal claim. Honesty labels or nothing. |
| Tamil voice, FSSAI date engine, kirana integration, community sharing | Post-hackathon roadmap. |

## 5. The final stack (verified 4 Dec 2026; recheck at build time)

| Layer | Choice | Notes |
|---|---|---|
| Shell | **Expo SDK 58 + React Native 0.88 + TypeScript (strict)** | Both verified real today; RN 0.88 has no breaking changes; Expo Go for SDK 58 not on stores at release → use `npx create-expo-app --template default@sdk-58` + **development build**, not Expo Go. |
| State | Zustand | ~1 kb; no boilerplate. |
| Local DB | **expo-sqlite** | Schema core retained from supplied spec: food_items, inventory, outcomes, recipes, recipe_history, weekly_summary — with corrected columns (drop `streak_days` or keep forgiving; `name_tamil`). |
| Recipes | **Static JSON**, 30 dishes, use-it-up tags | Versioned in repo; no API. |
| CO₂e | **Static table from OWID/Poore & Nemecek** | Corrected values (rice 4.45, other veg 0.53, potatoes 0.46, others per Task 5); labels “estimated, not measured”. |
| Recognition | **Curated controlled photos + quick-add** | No model dependency in Tier 1. Mirage/Khana-class models evaluated post-hackathon via A6 spike. |
| UI | React Native Paper (MD3), gifted-charts | ₹ large, CO₂e below, equivalents damped. |
| Notifications | expo-notifications (weekly clear-out prompt) | Optional; must be dismissible. |
| Build/demo | EAS development build or direct APK; GitHub public repo; screen recording | EAS free-tier limits volatile — recheck; direct APK always works. |
| Cost | **₹0** | Holds only because nothing leaves the phone. |

## 6. The impact story that can actually win

Judging = **Environmental Impact, clearly shown**. Show exactly three numbers, each labelled, on one screen:

1. **“8 of 11 logged items used before their estimated date”** (per-item audit trail; denominator always shown);
2. **“Value of food cooked from stock: ₹127”** — *never* “₹ saved” (Define §10.4; Task 5 money section);
3. **“Scenario: up to ~0.9 kg CO₂e avoided (Poore & Nemecek 2018, displacement assumption 0–100%, not measured)”** — a range, with the assumption visible (Task 5: avoid double counting, displacement is a scenario choice).

Plus a half-page **Limitations** section judges can trust: medium-confidence India estimates included; no local user validation yet; recognition unverified; counterfactual pending a baseline; safety copy needs review. Judges reward honesty with the rubric they actually have.

**What it cannot claim:** measured waste reduction (needs the post-hackathon 4–6-week whole-kitchen pilot); accuracy figures; retention benchmarks; “saves water/land” beyond embodied factors; any India-specific GHG factor that isn't sourced.

## 7. Success criteria & kill conditions (unchanged)

**Define D1–D8** remain the goals for any user test (≥4/6 recognise the problem; ≥5/6 describe the workflow; D3 reframe trigger <3/6; D5 ≤3 corrections/≤90 s; D6 ≥2 of 3 suggestions cookable; D7 zero unsafe assertions; D8 ≥70% local appropriateness). **Project kill conditions** stay: D1–D3 fail, or an existing app completes the same task at similar/lower effort in the target setting → reframe or stop. **A6 stays Unknown** until a half-day spike on the actual demo phone.

## 8. The decision list — what the project needs from you now

Reply with one line each (or just "defaults" to accept all recommended defaults, marked ⋆):

1. **Audience:** ⋆weeknight household cook (POV-1) + shared-kitchen student (POV-2) on the demo narrative · weeknight cook only · student only
2. **Location:** ⋆Chennai (your context; cheapest honest testing) · other TN · online-only
3. **Hackathon scope:** ⋆Tier-1 loop (Capture→Confirm→Suggest→Cook→Close + honest dashboard) · suggestions-only slice · walkthrough-only fallback
4. **Interviews:** ⋆skip (declare “no user validation”, design for honesty) · 5–6 short calls 6–9 Dec (needs a day)
5. **Safety review:** ⋆not available (use most conservative wording; declare it) · available (who? contact/hrs)
6. **Name:** ⋆descriptive working title ("Use It First" / keep ₹-first framing) · keep RasOi + 2-min confusion test
7. **Team:** ⋆solo (fits Tier-1 scope) · team of 2–4 (say who/roles)

Then, in your own words: **“authorize Prototype”** — the only phrase that unlocks build. Until then this remains a document.

## 9. Provisional naming (2-minute test, if you want it)

- **Use It First** — descriptive, zero confusion, weak trademark catch.
- **RasOi** — familiar Hindi- kitchen sound; **collides with Rasoi Rani in-market**; transliteration ரசோய் is not Tamil. If kept, a five-person confusion test is mandatory (“what does this app do? what do you think it's called? what would you search for?”).
- Do **not** ship any name until the test runs. A clear, slightly boring name beats a resonant clashing one in a judged demo.

## 10. What this document is not

Not a prototype, not code, not a submission, not evidence of impact, not permission. It is the honest convergence of two weeks of looking — a buildable, judge-ready, ethically defensible concept with every weakness named. The next message that matters is seven short answers and either “authorize Prototype” or “iterate more”.

---

**Evidence and limits:** UNEP FWIR 2024 (household medium confidence); NABCONS/MoFPI post-harvest loss ≠ household waste; competitor facts verified 4 Dec 2026 (Task 1, two passes); Mirage tested in-house 4 Dec 2026 (notes/mirage-test-2026-12-04/); OWID factor corrections (Task 5); Define D1–D8/A1–A6 ([02-define.md](./02-define.md)); concept lineage ([03-ideate.md](./03-ideate.md) §§3–15). Personas fictional; no local users interviewed; no safety review; no impact measured; deadline 10 Dec 2026 5:00 p.m. EST = 11 Dec, 3:30 a.m. IST.
