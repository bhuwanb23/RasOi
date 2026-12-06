# Phase 3 — Ideate: concept options, competitive reality and a recommendation

**Updated:** 4 December 2026
**Status:** Ideate is **authorized** (user, 4 Dec 2026: “let’s go deep on Phase 3: IDEATE”). **Prototype, coding, building and entering the hackathon are NOT authorized.** This document compares design options; it does not select an audience, a location, a final scope or a name, and it commits no one to build anything.
**Evidence base:** [Empathize](./01-empathize.md) (accepted 4 Dec 2026), [Define](./02-define.md) (accepted by the user 4 Dec 2026 — “locked in”), [competitor report](../../research/task-01-existing-apps.md) (two verification passes, 4 Dec 2026), [synthesis](../../research/00-synthesis.md). Where sources disagree, the limits are stated rather than smoothed over.

---

## 0. What happened to the Ideate draft supplied this turn

A complete “Phase 3: Ideate” document arrived (concept “RasOi”, competitive tables, feasibility claims, impact model, RICE matrix, build plan). **It is treated as an unvalidated draft, not as this phase’s deliverable.** It contains material that is useful as raw ambition and method (a concrete workflow, an impact-focused judge strategy, tiered scoping, several sound design principles), and it contains claims that are withdrawn, wrong or invented. An honest Ideate has to fix these before comparing options:

**Withdrawn or false claims, by name:**

| # | Claim in the draft | Status and correction |
|---|---|---|
| 1 | “77% of users abandon food-tracking apps within 30 days” (three times, incl. as a cited “Empathize finding”) | **Withdrawn.** No food-waste-app abandonment baseline exists in our research; the nearest sourced figure (14 of 38 nutrition-app quitters citing time investment, JMIR 2023) does not transfer. Retention must be measured here or not claimed. |
| 2 | “No Indian prevention tool / no Indian household prevention app exists” | **False.** Rasoi Rani, FreshBoard, My Pantry, PantryPal and Pantrio are Indian-oriented and advertise overlapping features; Saveful launched in India in March 2026. See [Task 1](../../research/task-01-existing-apps.md). |
| 3 | “CO₂e impact dashboard — no competitor has this”; “shared kitchen — no app addresses this”; “₹ savings — ours alone” | **False as stated.** GastroScan (Denmark), Eatvora and FridgeSmart advertise impact dashboards (CO₂/water/money counters) and household/family sharing; Saveful’s Indian launch advertises a personalised impact-and-savings dashboard. Verified 4 Dec 2026. No uniqueness claim is available. |
| 4 | “GastroScan … no CO₂e dashboard, no shared kitchen”; “Eatvora … no CO₂ tracking, USD only, no sharing”; “Saveful … recipe suggestions only, no scan, no impact dashboard” | **Factually wrong** on the checked pages; corrected in [Task 1, second pass](../../research/task-01-existing-apps.md). |
| 5 | Technical figures: “YOLOv8 88.6% mAP@50, 13.5 ms, 21.5 MB, 7.7× faster/7.3× smaller than Faster R-CNN”; “MobileNetV2 97.1% on IndianFood30”; “ConvNeXt 239-class, 156K images”; “MobileNetV2 98/95/94%”; “SAM + SE-DenseNet121” | The IndianFoodNet30 figure is real but describes **30 single cooked dishes, 11,487 images**, in one pipeline — not raw fridge detection. The 239-class ConvNeXt claim was located on 4 Dec 2026 — a **non-peer-reviewed Medium post** (March 2026; ConvNeXt-Small, 1,56,000 images, 239 *dish* classes, top-1 ≈ 86.98%, unexplained 53% train vs 87% val divergence), plus the Khana benchmark (arXiv:2509.06006, ~131K images, 80 dish classes, ConvNeXT-S 86.72% top-1). Both evidence *cooked-dish classification*; neither transfers to loose produce detection. The YOLOv8 figures remain untraceable and are **excluded**. See §5. |
| 6 | Market figures: “India wastes 78–80 Mt/yr”; “₹1.55 lakh crore lost annually”; “61% know meal planning vs 37% do it”; “40% 30-day retention (vs 23% industry avg)”; “67% of urban households …” | 78.2 Mt household is **real (UNEP FWIR 2024) but medium confidence** and includes inedible parts. ₹1.55 lakh crore is a misquote of **post-harvest loss** (NABCONS, MoFPI: ₹92,000 crore–₹1.5 lakh crore), not household waste. The others are unverified and are **not used**. |
| 7 | Impact model: “₹ saved = Σ(price × kg used)”; “CO₂e avoided = kg × Poore & Nemecek factor”; “1.4 kg CO₂e per recipe”; “after 1 month ₹480 saved”; “1,000 users → 216,000 kg CO₂e” | **Food used is not food that would otherwise be wasted.** Price × mass is not savings; embodied footprint is not avoided emissions. Any such number needs a counterfactual. See §6. |
| 8 | RICE matrix (scores 3–10, no basis); “win thresholds” without denominators; 30-second/“>80%” targets presented as evidence | Removed rather than adjusted; scoring without data is theatre. |
| 9 | “RasOi” — ரசோய் — “Rasoi means kitchen in Hindi/Tamil” | “ரசோய்” is a transliteration of the **Hindi** word रसोई; it is not Tamil for kitchen. The name also **collides with Rasoi Rani**, an Indian in-market competitor in the same category. Treat the name as provisional; run a confusion test before any submission. See §9. |
| 10 | "You are a student based in Madurai"; “Madurai at 35°C”; “₹78,00,000” | **Not established.** Location remains TBD (Chennai is your stated context; Madurai appears only in research notes). No figure derived from an unconfirmed city is used. |
| 11 | Method: convergence on one concept with no alternatives; “Phase 4 Prototype” pre-committed | Divergence is done properly in §3–§4. Prototype remains **not authorized**. |

**Kept, because they survive scrutiny:** the workflow as a *hypothesis*; judge focus on Environmental Impact; tiered scoping as an idea (corrected in §8 and §10); design principles 1 (next action), 3 (first value fast), 4 (safety non-negotiable), 6 (Indian food first), 7 (forgive, don’t punish). Principles 2 (“₹ first”) and 5 survive only with honest labelling attached.

---

## 1. What Ideate means here (and what it does not)

Ideate answers: **which concepts are worth prototyping, in what order, and against which criteria?** It does not answer: what to build, whether the build works, whether users are helped, or whether impact exists. Outputs of this phase are arguments and comparisons, not features.

Standing constraints, unchanged:

- Personas and POVs are fictional composites; thresholds in Define §10 are proposed goals; nothing local is validated (no interviews, no observation, no competitor hands-on test, no safety review).
- The four withdrawn claims stay withdrawn. The category is occupied; differentiation must be tested, not asserted.
- Food safety: never claim safety from a photo, smell, appearance or inferred date; never recommend use after an Indian expiry/use-by date; a qualified review is required before any real-world guidance.
- Impact honesty: whole-kitchen baselines, counterfactuals, explicit displacement/disposal/rebound assumptions; “estimated”, never “saved” or “avoided” without qualification.
- Deadline context: submissions close **10 December 2026, 5:00 p.m. EST = 11 December, 3:30 a.m. IST** (rechecked on the rules page 4 Dec 2026: students, teams ≤ 4, original work during the event period, open-source tools/datasets credited, complete Devpost page, published criteria, organizer decisions final; 346 participants listed at check time).

## 2. Inputs taken from Define

Ideate serves the Define artifacts, not the other way round:

- **Hypotheses** H1 (decision moment), H2 (knowing what is on hand), H3 (concrete local suggestion) — each Ideate option below is tagged with which of these it actually tests.
- **HMWs** 1–9 (Define §6). Options below reference HMW numbers.
- **Success criteria** D1–D8 (Define §10.1) — used as the scoring basis in §4, and as pre-registered goals for any later test.
- **Kill criteria** A1–A6 and the project-level rule (Define §11): if D1–D3 fail, or an existing app completes the same task at similar or lower effort locally, reframe or stop.
- **Non-goals** (Define §8): no automatic purchasing, no photo-proves-safety, no mandatory inventory, no punitive streaks.

## 3. Divergent concepts (generate before judging)

Six genuinely different directions, including two that are not apps. Each states what must be true, the main risk, and its build cost if pursued to a demo. None is selected yet.

### C1 — Decision-moment companion (the user’s workflow, corrected)
Photo of fridge/shelf or a kirana bill → short corrected list → “cook this first” suggestion weighted by urgency → concise cook guidance → optional save-to-memory → editable list derived from confirmed stock and use. HMW 1, 2, 3, 6, 7. Tests H1–H3.
- **Must be true:** A2 (capture cheaper than typing), A3 (target living arrangement has problem + authority), local ingredient/recipe fit, safety guardrails acceptable.
- **Main risk:** recognition accuracy on loose produce/kirana packaging; maintenance decay after week 1; differentiation asserted rather than shown.
- **Cost:** highest of the options. A curated demo (40–60 items, 15–20 dishes, controlled shots) is feasible in days; a real pipeline is not.

### C2 — No-app “use-it-up” intervention (HMW 9)
A printed fridge-door card + a WhatsApp/Telegram bot: twice a week the user gets three prompts — (1) what’s closest to its date, (2) one concrete use for it, (3) “cooked / froze / tossed?” as one-tap reply that builds a private tally. No inventory, no photo, no account.
- **Must be true:** the mechanism — timely, concrete, local action at the decision moment — is what matters, not the scanning UX. If C2 works, it strengthens C1’s rationale; if it fails, C1 is in trouble too.
- **Main risk:** too thin to demo as “technology” for a judging panel that expects a prototype; may nonetheless be the most impact-honest element and the cheapest real test of H1/H3.
- **Cost:** very low. Can genuinely be built this week; doubles as the pre-deadline user touchpoint if the user wants interviews.

### C3 — Shared-kitchen claim-and-use board (POV-2, HMW 5)
A shared board for a hostel/flat shelf: each item card marked “mine / anyone’s — use by [date]”, with a “claimed” tap that moves it to someone’s plan. No public scoring, no blame, no individual waste ledger outliving the item.
- **Must be true:** a recruited shared-flat participant confirms low-friction value; ownership tagging beats norms alone (WRI norms trial did not outperform education alone on weighed waste — so norms are not enough evidence to build on).
- **Main risk:** adoption depends on flatmate consent dynamics; a solo submission can’t honestly demo multi-user value; scope creep.
- **Cost:** low for a two-screen demo; misleading without a real second user.

### C4 — Weekly “clear-out” ritual (timing variant of C1)
One weekly 10-minute slot (Sunday), guided: open fridge → list the 2–3 at-risk items → pick a bridge meal (e.g., curd rice, lemon rice, upma, omelette/dosa with chutney) → tap outcome. Framing: a ritual, not a chore; no daily logging.
- **Must be true:** timing and framing beat frequency; weekly is easier to sustain than thrice-weekly reminders (consistent with nudge findings that burden kills participation — Task 4).
- **Cost:** C1’s suggestion engine with a different cadence — can be a screen state, not a new product.

### C5 — Label-check companion (POV-3, HMW 4)
“Is this still OK?” — scan a barcode or type an item → best-before vs use-by explained per FSSAI framing + storage guidance + qualified uncertainty wording. Never “safe/not safe”; always “here is what determines it”.
- **Must be true:** users want a decision aid more than a recipe engine; qualified review confirms the wording is safe.
- **Main risk:** highest safety and regulatory sensitivity of the six; a single overconfident sentence is disqualifying. Useful as a *guardrail inside C1*, weak as a standalone pitch.
- **Cost:** low content cost, high review cost.

### C6 — Shop-first right-sizing (the H1 alternative)
Shift the intervention to the shop: pre-shop, show “what you confirmed having” (or last week’s list) → suggest quantities from actual use history. Tests whether waste is decided at purchase, not at 7 p.m.
- **Must be true:** overbuying at the shop is a bigger avoidable-waste pool than in-home spoilage for the segment; participants’ waste diaries would show it (A1).
- **Main risk:** weaker demo narrative; requires a working replenishment signal to avoid suggesting items already owned; competes for the same demo minutes.
- **Cost:** medium; depends on C1’s history data existing.

### Comparison against Define criteria

Scores: ✓ strong, ~ partial, ✗ weak/unknown. “Evidence” = how much *our* research supports it (always “untested locally”).

| Criterion (source) | C1 | C2 | C3 | C4 | C5 | C6 |
|---|---|---|---|---|---|---|
| Attacks decision moment (H1) | ✓ | ✓ | ~ | ✓ | ~ | ✗ (targets shop) |
| Knowing-on-hand mechanism (H2) | ✓ | ~ | ✓ | ~ | ✗ | ~ |
| Local suggestion fit (H3) | ✓ | ✓ | ~ | ✓ | ✗ | ~ |
| Capture burden acceptable (D5) | ~ (unproven) | ✓ (none) | ✓ | ✓ | ~ | ~ |
| Safety risk (D7) | ~ | ~ | ✓ | ~ | ✗✗ | ~ |
| Counterfactual honesty | ~ | ✓ (tally only) | ~ | ✓ | ✓ | ~ |
| Differentiation (unproven everywhere) | ~ | ~ | ~ | ~ | ~ | ✗ |
| Demo feasibility ~6 days, solo | ~ | ✓ | ~ | ✓ | ~ | ~ |
| Judge clarity (Environmental Impact) | ✓ | ~ | ~ | ~ | ✗ | ~ |

**Converging recommendation (proposal only — user decides):** **C1 as the demo spine, C4 as its framing** (“one weekly 10-minute clear-out”, with C1’s engine doing the work), **C2 shipped alongside as the no-app fallback** and as the honest validation probe if any user testing happens before the deadline, **C5 absorbed as guardrail screens/wording** (not a product), **C3 only if a real shared-flat participant is recruited**, **C6 as one optional screen** (“replenish”), not a pillar. **Rasoi/receipt capture is the hypothesis to demo, not the proof of anything.**

## 4. Market reality check (verified 4 Dec 2026; vendor self-descriptions, no hands-on tests)

Full map lives in [Task 1](../../research/task-01-existing-apps.md) (second pass appended 4 Dec 2026). The strategic picture:

**The category is occupied globally, including impact dashboards, household sharing and AI photo capture:**

| Product | What it advertises (checked 4 Dec 2026) | The honest implication |
|---|---|---|
| GastroScan (DK) | Fridge photo/video/receipt scan; 1,000+ ingredients; expiry alerts; household sharing; **impact dashboard ($ saved, kg CO₂ avoided, food rescued, water saved)**; DA/FR/DE/PT/ES | “We have the impact dashboard” is gone as a differentiator. No Indian ingredients/₹/Tamil found — that claim survives, unverified, as a target spec, not a fact. |
| Eatvora (US/intl) | Scan incl. expiry dates; Rescue Mode; AI recipes using expiring items first; **monthly report card (money saved, CO₂ prevented, water conserved)**; household sharing up to 5; USD | “No CO₂ tracking / no sharing” is false. Untested in India; one negative Play review (unverified). |
| FridgeSmart (US) | Photo scan w/ quantities + freshness-date estimates; Chef Lumi; family fridge (4); “real numbers, not estimates” (its claim); $4.99/mo | “AI estimates freshness” is advertised elsewhere; our tropical-shelf-life angle must be *better and honest*, not merely present. |
| FridgeVis (GB), FridgeSnap AI (CN), What The Fridge?! (CA) | Generic photo→recipes; “500k+ ingredients” / “40% waste reduction*” asterisked marketing; receipt/voice/barcode entry + insights | The genre exists at every quality level; asterisked claims show what passes as “evidence” in this market. |
| **Rasoi Rani (India)** | Kirana-bill scanning, pantry tracking, Indian recipes, shopping lists, multilingual AI cooking chat | Closest local adjacency; Indian recipes + ₹ lists already. |
| **FreshBoard (India)** | Indian-food image recognition, refill predictions, grocery lists | Recognition of Indian food already claimed in-market. |
| **Saveful (AU→IN)** | Launched in India March 2026 (AAHAR 2026; Centurion University partnership; “Saveful 2.0” on Play Store; **personalised impact/savings dashboard**; behavioural design heritage) | A government-adjacent, university-distributed, Indian-localised product with an impact dashboard. The draft’s dismissal (“recipes only”) was wrong. Features/availability in Chennai unverified. |
| My Pantry / PantryPal / Pantrio / NoWaste / PantryAI / Remy / Nosh / Samsung Food+ / KitchenMate | See Task 1 | Overlapping inventory/capture/lists; PantryAI self-declares no expiry notifications/shopping lists/chat-voice Cook Mode — self-declared limits are design choices or unmet needs, not verified user demand. |

**What this means for ideation:** every feature in the user’s workflow — capture, suggest, memory, list, impact feedback, sharing — is advertised by someone, most now with an impact-style dashboard. The only defensible differentiator candidate remains **local fit + honest uncertainty + lower upkeep** (Define §9), and it is unproven for any of them, including ours. **“We are the only…” is off the table. “We are better at X for you, and here is how we know (or don’t)” is the ceiling.**

### If a judge asks about a specific app (honest one-liners)

- *“How is this different from GastroScan?”* → GastroScan is Danish-market, Danish/European-language, and Danish-grocery-integrated; our checked evidence found no Indian ingredient set, no ₹, no Tamil/English Indian wording, no tropical storage data — and its CO₂ counter is exactly the kind of unverified estimate we deliberately label. We do not know its real-world accuracy; we don’t claim it.
- *“…from Saveful in India?”* → Saveful ships behavioural-design quality and a university/government-backed rollout. Our checked evidence says its Indian feature set and local availability are unverified; we would beat it only on demonstrable local ingredient fit, ₹-clarity and safety wording — which we must show, not assert. If a user test shows Saveful (or Rasoi Rani) completing the task better, reframe or stop (Define §11).
- *“…from Rasoi Rani / FreshBoard?”* → They are the closest local comparators; neither (checked) advertises a whole kitchen-waste measurement or an honest counterfactual. That is a hypothesis to test hands-on, not a victory lap.
- *“…from No Food Waste / Zomato Food Rescue / Too Good To Go?”* → Redistribution moves already-surplus food; this project prevents in-home waste. Different jobs, different counterfactuals; no shared claims.
- *Anything else?* → If it isn’t in Task 1, it doesn’t exist for citation purposes until verified on a store/site.

**Named in the supplied draft but not located/verified** (FridgeFix, RecipeScan, FridgeRescue, Fridgi, Fridge Check, “FridgeAI” as a standalone): never cite these; if found later, add to Task 1 and re-check §4.

## 5. Technical feasibility — what is real, what is not

### 5.1 What the literature actually supports
- On-device pipelines (TFLite/int8), YOLOv8-family detectors and MobileNetV2-family classifiers are mature and documented — as open-source tooling, with credit.
- **IndianFoodNet30** (Agarwal et al. 2023; pipeline: Tiwari et al. 2024, Front. Comput. Sci.): 11,487 images, **30 classes of single cooked Indian dishes**, image-level splits, reported top-1 ≈ 97.1% (F1 89.4) in that pipeline; transfer ≈ 82–90% to UEC-Food100/Food-101/UEC-Food256. This evidences **cooked-dish classification under controlled conditions** — not detection of raw loose produce, packaged kirana goods, quantities, or mixed plates in a dim fridge.
- **No published, replicated benchmark exists** for raw Indian grocery detection in unconstrained home photos — loose coriander vs cilantro, curry leaves, kirana packaging. The dish-classification literature is real but off-target: IndianFoodNet30 (11,487 images, 30 dishes, ~97.1% top-1 in one pipeline), the Khana benchmark (arXiv:2509.06006; ~131K images, 80 dish classes; ConvNeXT-S 86.72% top-1 / 97.58% top-5), and a non-peer-reviewed March 2026 Medium post reporting a 239-class ConvNeXt-Small at ~87% top-1 (unexplained 53% training vs 87% validation divergence; dishes, not ingredients). The “YOLOv8 88.6% mAP@50 / 13.5 ms / 21.5 MB / 7.7× faster” figures remain untraceable and are **excluded from all documents**.
- Multi-dish/platter segmentation research (SAM + SE-DenseNet121) exists as preprint work; promising, not shippable in days, not necessary for a curated demo.

### 5.2 What that implies for a hackathon MVP
- **Recognition is the demo, not the product.** The honest mechanism is Define’s Confirm step: the app says “we think these are here — add/remove/adjust”, and correction cost is the success metric (D5), not claimed accuracy.
- **Curated scope:** 40–60 items (e.g., tomato, onion, coriander/malli, curry leaves, green chilli, lemon, curd, milk pouch, idli/dosa batter, dals, rice, eggs, ginger, garlic, tamarind…). **15–20 dishes**, vegetarian-forward (sambar, rasam, curd rice, lemon rice, upma, beans poriyal, dal tadka, tomato chutney…), each mapped to plausible at-risk items. Detection for the demo runs on **controlled photographs, labelled as such in the UI and the write-up**.
- **Manual quick-add is the primary path**, photo the assistive path. This was always the right design (Define H2) and the literature does not change it.
- **Shelf-life:** a hand-checked 40–60-row table with FSSAI-aligned wording (best-before vs use-by; “quality, not safety guarantee”), conservative defaults, “when in doubt, don’t” prompts, and an explicit screen that the app cannot certify safety. No smell/appearance advice, ever.
- **Memory/list/dashboard:** trivial local database work (SQLite/Room or Firestore-lite); the analytics are the honesty problem (§6), not the engineering.
- **Licence/data hygiene:** verify IndianFoodNet30/IndianFood30 terms before any reuse; credit Poore & Nemecek (open access) properly; “use only data with permission” applies to everything including photographs of user food (consent).

### 5.3 Honest effort estimate (from 4 Dec, to 10 Dec 5 p.m. EST)

| Tier | Contents | Realistic? |
|---|---|---|
| 0 (done) | Research, Define, Ideate | Yes |
| 1 — demo slice | Capture (curated photo set + quick-add) → Confirm → 2–3 suggestions from 15–20 dishes → concise cook guidance → one-tap “used / froze / tossed” → weekly tally screen with **honest labels** (“items used”, not “kg saved”) | Feasible solo or pair in ~5–6 days, tight but feasible; depends on skill level and how much UI already exists |
| 2 | Phone-camera inference of the curated set for real (quantized model), simple image matching | 2–4 extra days; high risk of regression chaos before deadline |
| 3 | Tamil voice, shared mode, notifications, grocery calc | **Post-hackathon. Do not start.** |

**A6 (implement recognition + guardrails credibly by deadline) remains Unknown** until a short feasibility spike runs — which itself requires Prototype authorization. If Tier 1 misses, the fallback is C2-style demo plus paper screens (a labelled walkthrough), which still satisfies “demo video or walkthrough” if build instructions are provided.

## 6. The impact model judges will actually reward

**No invented precision.** The submission may show exactly three numbers, each with its label:

1. **Food used from stock** — per-item audit trail from Confirm → Cook → “used” tap. Label: *“logged items cooked from stock — not energy audited, not counterfactual.”* Denominator shown (e.g., “28 of 41 logged items”).
2. **Value of food used** — ₹ at locally observed prices. Label: *“value of food cooked, not cash saved.”* Never “₹ saved”.
3. **Scenario emissions** — kg of that food × category factor from Poore & Nemecek 2018 (via [Task 5](../../research/task-05-carbon-data.md)) **with a displacement factor < 1** stated, disposal and boundary notes, and a range, not a point. Label: *“illustrative scenario with assumptions; not measured avoidance.”* If a food category factor isn’t in the checked source table, don’t quote it.

**Explicitly omitted from all materials:** “after 1 month ₹480 saved”; “1,000 users → 216,000 kg CO₂e”; “40% waste reduction”; any number without a denominator and a counterfactual statement. The counterfactual for household prevention (“would this kg otherwise have been binned?”) is only answerable by a baseline/pilot comparing households (Define §10.3) — which is a post-hackathon design, stated as such.

**Why this still scores:** the sole criterion asks *how clearly the project reduces waste, emissions, resource use or environmental harm*. Clarity = a named mechanism (decision-moment use-it-up), a per-item audit trail, an explicit counterfactual doing honest work, a plausible evaluation plan (whole-kitchen, baseline vs control, ≥1 baseline week), and a limitations section that names every assumption. Several market leaders ship bigger dashboards with smaller honesty; the differentiator is legibility, not magnitude.

## 7. Win metrics mapped to the single judging criterion

| Rubric limb | What the project can honestly show | What it cannot |
|---|---|---|
| Reduces waste | Per-item outcomes; whole-kitchen pilot design; (if any user testing happens) D1–D8 results with denominators | Measured kg avoided at hackathon time |
| Reduces emissions | Scenario model w/ cited factors, displacement assumptions, ranges | Measured CO₂e avoided |
| Reduces resource use | Purchase-vs-use comparison screen (optional); reduced repeat purchases as a *logged* hypothesis | “Resources saved” claims |
| Reduces environmental harm | Safety guardrails + limitations; prevention > redistribution framing; no misuse of dates | Health-harm reduction claims |

**Revised, honest validation goals** (replace the draft’s “win thresholds”): keep Define §10 (D1–D8; task success; median time; per-photo correction count; week-2 retention *with a stated reason*; zero unsafe recommendations on the adversarial date-label set). There is **no credible external benchmark** for 30-day retention in this category; do not cite one.

## 8. Hackathon compliance — rechecked 4 Dec 2026

From the [rules](https://green-shift-hacks.devpost.com/rules), [overview](https://green-shift-hacks.devpost.com/) and [requirements](../04-submission-requirements.md) (full text in this repo):

| Requirement | Status |
|---|---|
| Original work created during the event period | Yes — nothing prebuilt is being reused except credited open-source tools/datasets |
| Pre-existing open-source tools/datasets, clearly credited | Plan in place (TFLite/YOLOv8-family, MobileNetV2, Poore & Nemecek, IndianFoodNet30 if licensed) — credits go in code README *and* Devpost page |
| Students only / above age of majority / companies excluded | **User must self-verify**; not asserted here |
| Teams ≤ 4 | Not yet known whether solo or team — see §11 |
| Working prototype | Only if later authorized; Tier 1 is the smallest honest version |
| Complete Devpost page: story, all team members, demo video or walkthrough, source code or build instructions | Checklist exists ([docs/08](../08-submission-checklist.md)); not started |
| Write-up: problem, users, approach, expected environmental benefit, tools, limitations; data permission | The structure in §10 below is the corrected story skeleton |
| Sole criterion: Environmental Impact | See §6–§7; no other limb exists, so no points come from polish |
| India eligible (not among standard exceptions checked) | Yes as listed, but local eligibility/residence law is the user’s to confirm |

**Deadline math:** Tue 4 Dec → Thu 10 Dec, 5:00 p.m. EST = Fri 11 Dec, 3:30 a.m. IST. Treat Thu-evening IST as the hard cut-off; the 9 Dec EST internal target is prudent. Recheck the listing before submitting.

## 9. Names, positioning and the “RasOi” question

- **Rasoi** (रसोई) is Hindi for kitchen; **ரசோய்** in the draft is a transliteration spelling, not a Tamil lexeme — if the audience is Tamil-speaking households, the name reads foreign even there.
- **Rasoi Rani** is an in-market Indian product in the same category (bill scanning, Indian recipes, AI cooking chat). “RasOi” is a near-neighbour; judges and users may read it as derivative. A confusion test (“what does this app do? what do you think it’s called?”) costs 2 minutes with 5 people.
- Keep “RasOi” only as a working title; alternatives worth one line each: *Use It Up* / *Mun–Mupri* (no — don’t invent Tamil you can’t verify) / *Fridge First* / *Anna Ready* (അന്നം is Malayalam — also wrong). **Honest recommendation:** pick a plainly descriptive English working title (e.g., “Use It Up — your kitchen’s use-first companion”) for the hackathon, and revisit naming after user tests. A memorable name is not worth failing the originality optics.

## 10. Corrected submission-story skeleton (NOT started)

1. **Name/tagline** — plainly descriptive; tagline = the one honest promise (“Cook what’s expiring; see what you actually used”).
2. **Inspiration/problem** — UNEP FWIR 2024 India household ≈ 78 Mt (medium confidence, incl. inedible parts); ~55 kg/person/yr; locally: “I bought coriander for one dish; half wilted by Thursday” (composite, labelled). Never “78 Mt of edible food”, never ₹1.55 lakh crore.
3. **What it does** — capture → correct → use-first suggestion → cook guidance → one-tap outcome → honest weekly tally. Name the confirmation step as the feature.
4. **How we built it** — Flutter/TFLite or PWA + curated dish set; credit everything.
5. **Challenges** — recognition limits on loose Indian produce; tropical shelf-life data scarcity; keeping the promise honest (labels, counterfactuals).
6. **What we learned** — nudge burden beats information value (Task 4, carefully worded); Indian single-dish datasets ≠ raw fridge detection; honesty is a feature users/judges can parse.
7. **Environmental impact** — §6 verbatim: three labelled numbers; whole-kitchen pilot plan; limitations paragraph listing every assumption and the counterfactual gap.
8. **What’s next** — pilot design; hands-on competitor study vs Rasoi Rani/FreshBoard/Saveful; qualified safety review; only then features.
9. **Demo video** — 2–3 min, real photos (consent), labelled demo data; no mock “1000 users” montage.
10. **Limitations** — half a page; compulsory.

## 11. Open questions — the decisions this phase needs from you

1. **Audience:** weeknight household cook (POV-1), shared-kitchen student (POV-2), or both? (C3 and demo framing depend on this.)
2. **Location:** Chennai (your context) vs elsewhere TN vs online-only user tests? This decides ingredient set, language framing, and which competitors matter in the demo.
3. **Hackathon scope:** Tier 1 loop (recommended) vs suggestions-only slice vs walkthrough-only fallback?
4. **Interview appetite:** do you have ~4–6 hours before 9 Dec for 5–6 consented short calls (decision moment, capture burden, one label case)? Without any, Define remains unvalidated and the submission should say so.
5. **Safety review:** can you reach a food-safety/nutrition professional for a 30-minute wording review this week?
6. **Name:** keep “RasOi” with a confusion test, or use a descriptive working title?
7. **Solo or team?** (affecting Tier choice and submission completeness)

## 12. Status and gates

- **Done:** divergence across six concepts; criterion-based comparison; convergence proposal (C1+C4, C2 alongside, C5 as guardrails); two-pass 2026 competitive verification appended to Task 1; technical-feasibility reality check; corrected impact model; rules rechecked; compliance table; corrected story skeleton; audit of the second supplied end-to-end spec (§13); tech-stack blueprint review — local-first endorsed with corrections (§14).
- **Not done:** audience/location/name/scope decisions; any user contact; hands-on competitor testing; safety review; prototype of any kind; impact measurement; submission materials.
- **Next (in order):** you answer §11 → gate review → only on your explicit go-ahead, **Prototype** (Tier 1) with its own plan → build → submission checklist. **No code, prototype or entry is authorized by this document.** Deadline: 10 Dec 2026, 5:00 p.m. EST = 11 Dec, 3:30 a.m. IST — verify before entry.

---

## 13. Addendum — audit of the second supplied draft (“RasOi complete end-to-end spec”), 4 December 2026

A second document arrived this turn (system map, seven features, SQL schema, a “Day 1–7” build plan, Devpost copy, a judge-answer table, “impact scaling” projections). **Verdict: not adoptable as supplied; a salvageable design core exists underneath it.** It repeats withdrawn errors and adds new ones.

**Fabricated or disqualifying (must never reach submission materials):**

- **“In our testing, 4 out of 5 items were used before expiry.”** There is no testing of any kind. Invented empirical results presented to judges would be deceptive content — exactly what the rules prohibit.
- **“The #1 reason food-tracking apps fail (77% abandon in 30 days) is 6–8 steps per item”** — the withdrawn 77% figure plus an invented step count, repeated in the judge-answer table and in “What we learned”. Withdrawn again, permanently.
- **“3+1 recipe structure from the RCT that reduced waste 33–46%”** — the use-it-up RCTs (33%/46% vs baseline; 27%/33% vs control; effects faded at follow-up) knew nothing about recipe structure. **Fabricated causal linkage**; withdrawn. The 30-dish list may survive as a *heuristic*; the RCT attribution cannot.
- **“Rasoi users in Madurai saved 450 kg this month”** (invented social proof) and **“a group of students in Madurai … our own kitchens”** (invented identity, location and experience) and **“in India: zero household prevention apps exist”** in a judge answer — false (Rasoi Rani, FreshBoard, My Pantry, PantryPal, Pantrio, Saveful-India).
- **Scaling projections, stated twice with inconsistent numbers:** “1,000 users → ~108,000 kg CO₂e/year (≈23 cars)” and “10,000 users → 1,090 t CO₂e (≈50,000 trees)”. Invented extrapolation on invented per-week rates; “trees” is a category error. Excluded everywhere.
- **Technical citations that don’t exist as described:** “FoodLens — 2,000+ food categories completely offline (Flutter & LiteRT)”, “BiteLens”, “FreshTrack”. Checked 4 Dec 2026: the real GitHub “FoodLens” projects are label-OCR or Food-101/Streamlit demos — one explicitly *never compiled* — and none matches the description; BiteLens/FreshTrack were not located at all. Never cite. The YOLOv8 “88.6% mAP@50 / 7.7× faster / 7.3× smaller” attribution is untraceable.
- **OWID/Poore & Nemecek factor-table errors:** Rice listed as 3.55 (actual **4.45**), other vegetables 0.47 (actual **0.53**), potatoes vs root vegetables conflated (0.46 vs 0.43), “herbs & spices 0.40” absent from the dataset, “cane sugar 3.20” unverified (beet sugar is 1.81). Corrected values and the Zenodo-hosted CSV link: [Task 5](../../research/task-05-carbon-data.md) (“Verified factor values — 4 December 2026”).
- **Invented model presented as research:** “summer ×0.7 / monsoon ×0.75 shelf-life multipliers” and “metabolic rate doubles every 10°C therefore…” — a Q10-style rule of thumb exists in postharvest science, but **these constants for Indian home kitchens are invented**; there is no validated table. Remove the pseudo-coefficients; keep shelves as *qualified-review-required estimates*, labelled illustrative.
- **Shelf-life table presented as “research-backed Madurai defaults”:** the row values are plausible blog-grade guidance (e.g. coriander counter 1 day / fridge 3–4 days; coriander-in-water 10–14 days), not verified Indian peer-reviewed data; mixed currencies (counter/fridge/season); two rows garbled. Keep only with “illustrative, verify, get qualified review” labels.
- **Devpost copy describes a project that does not exist:** “We had to build both from scratch”, “In our testing…”, “we never recommend sensory checks” (nothing is built, nothing is tested). The submission must describe reality: designed, planned, demonstrated — not practised.
- **Build plan misdated:** 4 Dec 2026 is a *Friday*, 10 Dec is a *Thursday*; the plan also assumes finished days 1–5 that never happened. Deadline: 10 Dec 5:00 p.m. EST = 11 Dec, 3:30 a.m. IST.

**Salvageable, with corrections:**

- The system map and module split (capture → inventory → shelf-life/nudge → recipes → dashboard) — sound as a design sketch.
- SQLite schema — usable starting point; replace factors with the verified OWID values; drop or soften `streak_days`.
- “Use-it-up” tagging of ~30 South Indian dishes + days-remaining priority weighting — a reasonable heuristic (cite no RCT).
- OWID/Poore & Nemecek as the factor source **with corrected values** and the §6 labelling discipline.
- The dashboard’s “honesty rules” list (estimated-not-measured, ranges, visible citations) — keep verbatim; apply to every ₹/CO₂ figure.
- Tiered build idea, corrected: **Tier 1 only** — curated capture (controlled photos, labelled) → confirm → 2–3 suggestions → cook guidance → one-tap outcome → honest weekly tally. Everything else is post-hackathon.
- Design principles 1/3/4/6/7 (next action; fast first value; safety; Indian-first; forgive don’t punish).

**Gate status (unchanged):** Prototype, coding, building and entering the hackathon are **not authorized**. §11’s questions are unanswered; the §4 convergence is unreviewed; this addendum authorizes nothing and changes no phase. If the user later authorizes Prototype, the basis is §5.3’s Tier 1 plus the corrected §6 model — after the seven questions are answered.

---

## 14. Addendum — tech-stack blueprint reviewed; local-first endorsed; gate unchanged (4 December 2026)

A third supplied document this turn chose React Native (good), then “corrected” itself to a **pure local-first** architecture (better), and closed by asking to “lock this in and move to Phase 4”. Verdict: **the pivot is endorsed as the right engineering call; the blueprint is not adoptable verbatim; the gate is unchanged.** Architecture choices are design material, not authorization.

**Verified as current on 4 Dec 2026 (concede the headline):** [Expo SDK 58](https://expo.dev/changelog/sdk-58) (released 15 Oct 2026; React Native 0.88, React 19.3.0, iOS 27 support, Android 7+/compileSdk 37, Node 22.13.x) and [React Native 0.88](https://reactnative.dev/blog/2026/10/19/react-native-0.88) (19 Oct 2026; event dispatching moved to W3C EventTarget; Metro 0.87; no user-facing breaking changes) are real and current. [react-native-fast-tflite](https://github.com/mrousavy/react-native-fast-tflite) exists (Nitro Modules; Expo config plugins; CoreML/GPU delegates). RN vs Flutter does not decide impact; pick by skill, ecosystem fit and demo needs.

**Corrections and caveats (do not carry into any spec, code or story):**

- “YOLOv8 … 88.6% mAP@50, ~6 MB, 10–15 ms” — untraceable, still excluded; needs no defense, because no detection benchmark for loose Indian produce exists and Tier 1 does not depend on frame-processor detection.
- “MobileNetV2 97.1% on IndianFoodNet30” — a real result for **30 cooked dishes (11,487 images)**; not fridge-ingredient accuracy; do not present as such anywhere (code comments, demo voiceover, Devpost).
- **VisionCamera v5 + YOLOv8 frame processors at “30 FPS”** — the v5/TFLite integration path is, per the fast-tflite README (Apr 2026), partly private/sponsored access; the documented public example targets VisionCamera v4. A demo plan assuming v5 out-of-the-box is fragile; frame processors are unnecessary for Tier 1.
- **Expo Go for SDK 58 was not yet on the stores at release** (“within a few weeks”); scaffold with `npx create-expo-app --template default@sdk-58` and a **development build**, not Expo Go. Strict TypeScript API is the SDK 58 default; refs use instance types (`ViewInstance`…).
- Version trivia unverified and immaterial (“Hermes V1 default since 0.84”; “bridge removed in 0.82”). “India is 95%+ Android” is directionally true, unverified — do not cite without a source. Weekday labels wrong again (4 Dec 2026 is a **Friday**; 10 Dec is a **Thursday**).
- Supabase free-tier claims (500 MB, paused after 1 week of inactivity, Mumbai region) — moot after the cut; if it ever returns, recheck current terms. Gemini free tier (“15 RPM / 1,000 RPD”) is volatile — moot if the curated-JSON path is used; never a demo dependency.

**Endorsed architecture (only if and when Prototype is authorized):** 100% local — Expo SDK 58 + React Native 0.88 + TypeScript strict; `expo-sqlite` (the §13 schema, with corrected OWID factors); MMKV/AsyncStorage for prefs; Zustand for state; **static JSON recipe set** (30 dishes, use-it-up tags, versioned in-repo); **static OWID-derived CO₂e table** with the §6 labels and “estimated, not measured” wording; on-device TFLite only against the curated, controlled demo photo set; **no auth, no login, no cloud, no Gemini in the demo path.** Consequences: airplane-mode demo; nothing about a user leaves the phone; ₹/CO₂ screens keep the honesty labels; **Shared Kitchen and grocery-prediction leave the demo narrative entirely** (multi-kitchen mode = “future scope”, spoken, never shown). “On-device ML = zero cloud carbon” stays a qualitative design property, never a quantified saving.

**What this does NOT do:** authorize Prototype; answer §11’s seven questions; make anything “airtight”; retire the A6 feasibility spike — a half-day on the actual demo phone to confirm the chosen recognition path is still the first task after Prototype is authorized.

---

## 15. Addendum — Mirage (Cactus Compute) verified and benchmarked in-house; not the demo's foundation (4 December 2026)

A fourth supplied document this turn replaced the scan pipeline with **Mirage** (“22 MB Apache-2.0 vision-language model … single forward pass … OCR … structured decisions”, `cactus-react-native`), re-added Gemini Flash as “1 API key”, and again asked to “lock this in and move to Phase 4”.

**What is real (verified 4 Dec 2026):** Mirage exists — released 6 Nov 2026 by [Cactus Compute](https://cactuscompute.com/blog/mirage); Apache 2.0; 51.3M parameters; ~21.6 MB in “2-bit Cactus Quants”; `pip install -U cactus-compute`; weights and runtime on Hugging Face/GitHub ([Cactus-Compute/mirage](https://huggingface.co/Cactus-Compute/mirage)). It describes scenes, detects objects with boxes, emits masks, reads **Latin-script** text, and fills caller-supplied forms. Description languages: **English, German, French, Spanish, Italian, Dutch, Polish — no Tamil, Hindi or other Indic language.** Its headline latency (74 ms NPU / 107 ms CPU on a Galaxy S26-class flagship) is **vendor-measured**; no independent benchmark and no peer-reviewed publication exists (nothing on arXiv as of 4 Dec 2026); detection has no published mAP. “React Native integration” is plausible (`cactus-react-native` exists) but the Mirage-specific RN path is unverified, and both routes need a development build, not Expo Go.

**What happened when we ran it here** ([full outputs](../../notes/mirage-test-2026-12-04/mirage_outputs.json); [method](../../notes/mirage-test-2026-12-04/README.md); cloud x86_64 CPU, not an NPU; stock images used for internal verification only):

| Test image | Mirage output (actual) |
|---|---|
| Synthetic clean package (“FRESH MILK / BEST BEFORE 15 DEC 2026”) | OCR returned **“super”** for all three text regions; date not extracted; text scores 0.38–0.57 |
| iStock 3-D fridge illustration (near-ideal input) | jar (0.571), bottle, bowl, spice jar; generic **“vegetables (orange and green)” (0.658)** — no item named; scene misclassified as “product photography” |
| iStock colourful fridge-vegetables photo | watermark read as “text”; then **14 overlapping “leaf” detections** in rainbow colours (scores 0.33–0.54); no produce named |
| Latency | **~2.5–3.1 s**/image on generic CPU (flagship-NPU “74 ms” not representative of mid-range Indian phones; a third-party Tauri demo measured ~2.4–3 s on a Snapdragon 710) |

**Verdict:** Mirage is a real, openly licensed, genuinely interesting model — and **empirically unsuitable as the foundation of the demo's scan this week.** It misreads a spotless synthetic label, cannot name produce in close-up scenes (precisely the weakness its own 21 MB size implies), supports no Indic language, carries no public Indian-produce benchmark, and its structured output still needs the user's correction loop to be honest. “OCR reads expiry dates” and “one call replaces the pipeline” are withdrawn as claims.

**Consequences:**
- Tier-1 scan stays **curated controlled photos + manual quick-add**; Define's Confirm step is the mechanism — the test reinforces this rather than changing it.
- Mirage (or Khana/IndianFoodNet30-class models) may be evaluated **after** the hackathon; any in-week experiment needs the A6 spike on the actual demo phone, accuracy measured on our own 40–60-item set against Define D5 — and manual fallback always. Never a headline claim.
- Gemini Flash (“15 RPM / 1,000 RPD”, unverified and volatile) stays **cut** from the demo path; optional post-hackathon enhancement with the user's own key; never a dependency.
- “React Native + Expo SDK 58 local-first” (§14) stands unchanged; ₹0 holds only while nothing leaves the phone.

**Gate unchanged:** Prototype, coding, building and entering are **not authorized**; §11's questions remain unanswered; the §4 convergence remains unreviewed.

---

**Evidence and limits:** competitor and market facts in §§3–4 were checked 4 Dec 2026 against live store/site listings and news coverage ([Task 1, second pass](../../research/task-01-existing-apps.md)); all remain vendor claims or journalism, not tests. India waste figures are UNEP FWIR 2024 (household: medium confidence; food service/retail: very low). Poore & Nemecek factors were not re-derived here; see [Task 5](../../research/task-05-carbon-data.md) before using any factor. Personas are fictional. Thresholds in Define §10 remain proposed goals. Definitions and scope boundaries: [Define](./02-define.md).
