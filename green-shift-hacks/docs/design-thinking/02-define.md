# Phase 2 — Define: problem, point of view and testable scope

**Updated:** 4 December 2026  
**Status:** Define was **accepted by the user on 4 December 2026 (“locked in”)**. **Ideate is drafted ([03-ideate.md](./03-ideate.md)); Prototype, coding, building and submission are NOT authorized.** This document turns the Empathize desk research into a *working* problem definition, provisional points of view, journey maps and measurable success criteria. **Nothing here is validated by local users, a competitor test or a safety review.** Personas are fictional composites. Numbers are proposed test thresholds, not results.

**Evidence base:** [Empathize synthesis](./01-empathize.md), [cross-task synthesis](../../research/00-synthesis.md), [competitor report](../../research/task-01-existing-apps.md). Source limits are recorded in those documents and are not repeated in full here.

---

## 1. What Define can and cannot claim

| This document is | This document is not |
|---|---|
| A scoped hypothesis about who might need help, at which decision moment, and how success would be measured | Proof that the problem is common, severe or unserved in Chennai, Tamil Nadu or anywhere else |
| A specification of assumptions that could be wrong, and the tests that would expose them | A selected product, feature set, market or business model |
| A way to keep the user's photo-recognition and cooking-companion ideas comparable against existing tools | Evidence that photo recognition, an AI cooking companion, recipe memory or grocery suggestions are novel or better |

Two corrections from earlier drafts remain in force and shape everything below:

1. **The category is occupied.** Indian-oriented Rasoi Rani and FreshBoard, plus KitchenMate, Fridgy, RasanAi, Grocery AI, PantryAI, Remy and Samsung Food+, already advertise photo/receipt capture, AI meal suggestions, cooking guidance and shopping lists. Vendor listings are self-descriptions, not tests. [Task 1](../../research/task-01-existing-apps.md)
2. **There is no credible abandonment baseline** for household food-waste apps. The widely repeated “77% abandon” figure was withdrawn; the closest sourced number comes from a nutrition-tracking survey and does not transfer. Retention must be measured here, not assumed.

---

## 2. Working problem statement

> **People who buy and cook food for a household must decide what to eat under time pressure, with incomplete and unreliable knowledge of what they already own. Because checking stock, remembering what was bought, and judging whether an item is still usable all take effort at the moment of decision, the default is often to buy again or cook something familiar — leaving edible food to be discarded later. Existing apps can reduce this, but they typically depend on inventory upkeep the user must sustain.**

Three parts of that statement are *hypotheses*, each with a visible test:

| Hypothesis | Why it might be true | What would falsify it |
|---|---|---|
| **H1 — The decision moment is the bottleneck**, not shopping, storage knowledge or motivation. | Use-up and planning interventions show short-term gains but effects are inconsistent and often fade; burden and timing plausibly matter more than information. [Task 3](../../research/task-03-meal-planning.md), [Task 4](../../research/task-04-nudges.md) | Participants discard food at a different point — e.g. overbuying at the shop, or storage failure — and the “what shall I cook?” moment is not where waste is decided. |
| **H2 — Knowing what is on hand is the hard part**, and people would accept a low-effort capture method. | In a 19-student New Zealand study, none reported checking stock before shopping; photo-based capture is marketed industry-wide as the low-effort answer. [Task 6](../../research/task-06-student-genz.md), [Task 1](../../research/task-01-existing-apps.md) | People already know what they have, or capture effort/correction is as heavy as the manual entry it replaces. |
| **H3 — A concrete, locally edible suggestion converts intent into use** better than a reminder or a list. | Recipe relevance is a plausible failure point in independent app trials; Indian recipe and kirana-bill features are already advertised by Indian products. [Task 1](../../research/task-01-existing-apps.md) | People want reminders or planning only, reject suggested recipes, or cook something they already knew. |

**Scope boundary in the statement:** it concerns **prevention in a household the person partly controls** — not redistribution, restaurant surplus, institutional catering or policy. Rescue and sharing are researched but out of scope. [Task 7](../../research/task-07-food-rescue.md)

---

## 3. Provisional points of view (POV)

Written in the classic form *[user] needs [need] because [surprising insight]*. Each is a testable claim with an explicit kill condition.

### POV-1 — The time-pressed household cook
> A person who cooks most weeknight meals for a household needs a **fast, trustworthy answer to “what can I make right now from what is here?”** because the real cost of using food is not information but the seconds and attention available at 7 p.m., when checking the fridge and deciding feels more expensive than repeating a familiar meal.

- **Strongest supporting evidence:** short-term gains from use-up framing and planning; time and convenience barriers reported in broad surveys (not food-specific). [Task 3](../../research/task-03-meal-planning.md), [Empathize](./01-empathize.md)
- **Weakest link:** no local interview yet confirms this is the moment waste is created.
- **Kill if:** participants consistently cook from stock without help, or their waste originates before the cooking decision.

### POV-2 — The shared-flat or paying-guest resident
> A young adult sharing a kitchen needs **a way to see and claim what is jointly owned** without policing flatmates, because food in a shared fridge has ambiguous ownership and invisible expiry, so “whose is this?” becomes “leave it”.

- **Supporting evidence:** control over purchasing, storage and portions varies sharply by living arrangement; the New Zealand study found no pre-shop stock checks in shared flats. [Task 6](../../research/task-06-student-genz.md)
- **Weakest link:** this group may not control purchases, and household sharing is already an advertised feature (NoWaste, Pantrio).
- **Kill if:** users in shared kitchens report low friction, or the social cost of tracking peers is higher than the waste.

### POV-3 — The budget- and safety-cautious planner
> A household food planner needs **an honest signal about what is worth using and what is genuinely risky**, because date labels are poorly understood, appearance and smell are unreliable safety signals, and an app that says “still fine” without qualification would be trusted and could cause harm.

- **Supporting evidence:** a 2025 U.S. survey averaged 87% perceived label understanding versus 53% correct on the study’s scoring; FSSAI distinguishes best-before quality from use-by/expiry safety. [Task 2](../../research/task-02-date-labels.md)
- **Weakest link:** the label confusion evidence is U.S.-based; the Indian packaging mix and household storage differ.
- **Kill if:** safety framing makes people distrust the tool, or a qualified reviewer judges that no useful advice can be given without data the app cannot obtain.

### POV-4 (deliberately negative) — The non-user
> A person who already manages food adequately with habit, a shopping list and a visible shelf needs **nothing from this product**, because their waste arises from occasional schedule disruption, not from a missing tool.

- **Purpose:** keeps the team honest. If most interviewed people resemble this POV, the concept should be reframed or dropped rather than built. [Empathize §4](./01-empathize.md)

---

## 4. Provisional personas

Fictional composites for design discussion — **not interviewed people, not demographic claims, and not a selected audience**.

| | **A. Weeknight cook** | **B. Shared-kitchen student** | **C. Household planner** |
|---|---|---|---|
| **Context (hypothetical)** | Cooks 4–5 dinners weekly; shops 1–2 times a week; some control of fridge | Shared flat or paying guest; owns some food; small fridge, maybe one shared shelf | Buys for a family; balances budget, preferences and leftovers |
| **Job to be done** | “Get a decent meal on the table fast, using what is about to go off.” | “Use my own food before it spoils, without negotiating with flatmates.” | “Plan meals that the household will actually eat and that fit the budget.” |
| **Likely trigger** | Arriving home late; fridge half-full of partial ingredients | Noticing something spoiled; end of week | Weekly shop; a change in who is home |
| **What they control** | Purchases, cooking, portions (partly) | Own items; shared shelf; little control of others’ food | Purchases, menu, storage |
| **What we must not assume** | That they lack skill or motivation | That they own, buy or cook at all — a catered hostel resident does not | That the U.S. average wasted-food value describes them |
| **Evidence status** | Composite of POV-1 and general use-up research | Composite of Task 6 questions, not findings | Composite of label and budget research |

**Audience is not yet selected.** The user's own location (Chennai, Tamil Nadu) and earlier mentions of Madurai/Tamil Nadu make a Tamil Nadu setting the most convenient place to test, but convenience is not a market decision. Food-service and catered-hostel residents may require an institutional rather than app solution. [Task 6](../../research/task-06-student-genz.md)

---

## 5. Jobs to be done and decision moments

| Moment | Job | Current workaround | Why it might matter |
|---|---|---|---|
| **The shop** | “Buy enough for the week without duplicating what I have.” | Memory, a paper list, a photo of the fridge, checking the shelf again | Pre-shop stock checks were absent in the one small student study; overbuying may be the real loss point. |
| **The 5 p.m. question** | “Decide dinner in under two minutes.” | Habit, delivery apps, asking the household, opening the fridge | Highest-frequency, lowest-patience moment; where a suggestion either helps or is abandoned. |
| **The partial ingredient** | “Use the half bunch, half packet, half tin.” | Improvise, freeze, or let it go off | Portions and packs rarely match recipes; a single-item suggestion may fit better than a full meal plan. |
| **The label check** | “Is this still OK?” | Sniff test, printed date, web search, ask someone | Safety-bearing; an app must not overstate certainty. |
| **The clear-out** | “Deal with what is left before it spoils.” | Cook-ahead, freeze, share, compost, discard | Where waste becomes visible and countable. |

---

## 6. How-might-we questions

Prioritized for the next phase; **none is a decided feature**.

**Primary (the concept must answer at least one well):**

1. How might we help someone decide what to cook **in under two minutes**, using food already on hand, without asking them to maintain an inventory?
2. How might we make what is on hand **visible and correctable with almost no typing** — accepting that photo recognition will sometimes be wrong?
3. How might we make the suggestion **actually cookable** — right ingredients, equipment, skill, time, budget and local taste — rather than merely plausible?
4. How might we communicate **uncertainty about quantities, dates and safety** so that the user stays the decision-maker?
5. How might we let a household or flat **coordinate without surveillance or blame**?

**Secondary (worth exploring only if the primary answers hold):**

6. How might we let the user **remember what worked** — a cooked meal, a substitution, a preference — so the second week is easier than the first?
7. How might we turn **confirmed use** into a grocery list the user can edit, without implying automatic purchasing or claiming savings?
8. How might we show environmental benefit **honestly**, given that food used is not necessarily food that would have been wasted? [Task 5](../../research/task-05-carbon-data.md)
9. How might we help someone **without an app at all** — a printable list, a fridge note, a message? An honest answer here may beat the product.

**Questions deliberately not asked yet:** growth, monetisation, marketplace partnerships, gamified streaks. Engagement mechanics are not impact, and punitive streaks are excluded on principle. [Task 8](../../research/task-08-gamification.md)

---

## 7. Current (as-is) journey

Reconstructed from desk research and therefore **hypothetical in its specifics**. Each stage names the evidence gap that an interview or observation should close.

| Stage | What likely happens | Friction (hypothesis) | Evidence gap |
|---|---|---|---|
| **1. Notice** | Sees the fridge or a shelf; may not register what is oldest | No single view; items behind others; shared shelves | Do people actually look, and when? |
| **2. Shop** | Buys from habit, a list, or a recipe plan | Duplicates; pack sizes exceed need; unplanned top-ups | Is overbuying or in-home spoilage the larger loss? |
| **3. Store** | Puts food away, sometimes without dates or labels | No record of when it arrived; storage advice inconsistent | Do people decant, label, freeze? |
| **4. Decide** | Opens the fridge at mealtime and chooses | Decision fatigue; unfamiliar partials; “nothing to eat” | Time spent, alternatives considered, who decides |
| **5. Cook** | Cooks a familiar meal, or orders in | Recipe needs items not present; portions mismatch | Does a suggestion change the outcome or only the plan? |
| **6. Leftovers** | Chills, shares, or forgets | Leftovers re-enter the same blind loop | What happens to leftovers the next day? |
| **7. Discard** | Bin, drain, compost, animal feed, give away | Guilt or indifference; loss is invisible and unmeasured | Where does waste physically go, and is any of it avoidable? |

**Measurement consequence:** any later evaluation must count waste across the **whole kitchen**, not only items the app knows about. Logged items are a biased sample. [Synthesis § future evaluation](../../research/00-synthesis.md)

---

## 8. Future (to-be) journey — the proposed workflow

This is the user's proposed concept, recorded as a **design hypothesis**:

> fridge photo → AI suggestions reviewed and corrected by the user → practical recipe/cooking guidance → optional remembered recipes and preferences → editable grocery suggestions based on confirmed stock, use and history.

| Step | What the user does | What must be true | Failure mode to design against |
|---|---|---|---|
| **1. Capture** | Photographs the fridge or shelf, or scans a bill | Recognition is good enough that correction is cheaper than typing; works in poor light; handles Indian packaging and loose produce | Silent false positives; missing items behind others; photo taking feels intrusive or slow |
| **2. Confirm** | Reviews a short list; adds, removes, adjusts quantity | The correction UI is fast and the app never pretends to know more than it does | Long confirmation lists reintroduce the inventory chore |
| **3. Suggest** | Sees 2–3 concrete meals, with one “use this first” option | Suggestions match equipment, time, skill, diet, allergies and taste | Generic or unsafe suggestions; recipes requiring a shop |
| **4. Cook** | Follows concise guidance | Steps fit a real kitchen; substitutions are offered; quantities are approximate and honest | Over-precise quantities imply false measurement |
| **5. Remember** | Optionally saves what worked | Memory reduces future effort | Silent preference profiling; privacy creep |
| **6. Replenish** | Reviews an editable list of what was actually used | List is a suggestion the user controls | Implying automatic ordering, savings or guaranteed stock |

**Explicit non-goals:** no automatic purchasing; no claim that a photo proves safety or freshness; no requirement to photograph every item; no punitive streaks or public leaderboards.

---

## 9. Feature hypotheses against the existing market

Each proposed feature is listed with what already advertises something similar. **Overlap is the default assumption**; differentiation must be demonstrated by a task test, not by feature absence.

| Proposed feature | Already advertised by (vendor claims only) | What would have to be true to matter | Principal risk |
|---|---|---|---|
| **Photo / bill recognition of stock** | Rasoi Rani (kirana-bill scanning), FreshBoard (Indian-food image recognition), KitchenMate, Remy, Samsung Food+, Grocery AI, PantryAI, My Pantry, NoWaste | Local recognition accuracy high enough that correction is trivial; capture fits a real routine | Accuracy on Indian packaging and loose produce; privacy; false confidence |
| **AI cooking companion (chat/voice)** | RasanAi, KitchenMate, Fridgy, Rasoi Rani website, PantryAI “Cook Mode” (which says it lacks chat/voice/timers) | Advice is concrete, safe, equipment-aware and better than a search result | Generic output; unsafe food-handling advice; hallucinated quantities |
| **Recipe memory / preferences** | RasanAi saved collections, KitchenMate recipe history, Fridgy cooking history, Samsung Food+ | Memory visibly reduces effort by week two | Thin personalisation; privacy |
| **Editable grocery suggestions** | FreshBoard refill predictions, Rasoi Rani shopping lists, Grocery AI, Remy, Samsung Food+ | List reflects confirmed stock, not guesses | Implying savings or automatic ordering; duplicating items already owned |
| **Impact feedback** | PantryAI, Nosh, Remy, Samsung Food+ | Counterfactual is stated and evidence-based | Food used ≠ waste avoided; purchase price ≠ savings |

**Differentiation hypothesis (unproven):** not the features, but **local fit plus honest uncertainty plus lower upkeep** for a specific Tamil Nadu household or shared-flat context. Any of the three alone is insufficient. If a competitor already delivers the same task at similar effort in the target setting, the case for building collapses; the research would then support a different intervention, a narrower job, or withdrawal.

---

## 10. Measurable success criteria

All thresholds below are **proposed test goals, not results**. Fix them before testing and record deviations.

### 10.1 Define-stage criteria (can be assessed with 5–8 participants and a paper or clickable prototype)

| # | Criterion | Measure and denominator | Proposed threshold |
|---|---|---|---|
| D1 | The problem is recognised from a description | Participants who describe the same decision moment unprompted / participants interviewed | ≥ 4 of 6 |
| D2 | The problem is prioritised against alternatives | Participants ranking it in their top three household food concerns / participants | ≥ 3 of 6 |
| D3 | No dominant existing behaviour already solves it | Participants who already check stock before shopping or cooking without help / participants | < 3 of 6 (otherwise reframe) |
| D4 | Concept is comprehensible without explanation | Participants who can describe the workflow back correctly after seeing it once / participants | ≥ 5 of 6 |
| D5 | Capture burden is acceptable | Median corrections per photo; median time to confirmed list | ≤ 3 corrections and ≤ 90 s |
| D6 | Suggestions are cookable, not merely plausible | Suggested meals participants say they could cook tonight with what they own / meals shown | ≥ 2 of 3 per participant |
| D7 | Safety communication is not misleading | Scripted ambiguous-date and spoiled-food cases where the prototype implies certainty | 0 unsafe assertions; 100% of advice qualifies uncertainty (reviewed by a qualified person) |
| D8 | Local fit | Recipe/ingredient suggestions judged culturally and practically appropriate by local participants | ≥ 70% accepted as appropriate |

### 10.2 Prototype-stage criteria (only if Ideate and build are later authorized)

- **Task success:** a first-time user plans one real meal from their own fridge unaided; target ≥ 80% of attempts, with failures categorised.
- **Time to first acceptable suggestion:** target median ≤ 60 s from app open.
- **Correction cost:** share of recognised items edited or deleted, reported per photo — a honest accuracy proxy, not a headline.
- **Week-2 retention with a reason:** participants still using it *and* able to name what it saved them; drop-off reasons recorded. Retention alone is not success.
- **No unsafe recommendation:** in an adversarial test set of common Indian packaged and loose foods with ambiguous dates, zero cases recommending use after use-by/expiry; all others state uncertainty. [Task 2](../../research/task-02-date-labels.md)

### 10.3 Outcome criteria (post-hackathon, only if the project continues)

- **Primary:** **kg of avoidable food waste per household-week** across the whole kitchen, measured against a baseline and a comparable control group where feasible; report per-person-week when household size and presence are known. Definition of avoidable/edible portions fixed in advance; all disposal routes documented.
- **Design:** at least one baseline week plus repeated follow-up; households measured identically; record size, absent days, events and measurement burden. A 4–6-week controlled pilot would fall **after** the 10 December 2026 deadline and cannot be cited as hackathon evidence.
- **Secondary:** ease and time cost, safe comprehension, food use (reported separately), optional grocery spend (a comparison, not “savings”).
- **Emissions:** scenario model only, with food-category factors, explicit future-production displacement, disposal and rebound assumptions, units, boundaries, sensitivity and uncertainty. No transferred effect size. [Task 5](../../research/task-05-carbon-data.md)
- **Minimum meaningful effect:** to be set from a power calculation before the pilot; if the study cannot detect a plausible difference, say so rather than reporting a null as proof.

### 10.4 What will *not* be counted as success

Downloads, sign-ups, meals logged, recipes generated, “money saved” computed as price × food used, CO₂e computed without a counterfactual, or a single enthusiastic interview.

---

## 11. Assumptions register and kill criteria

| # | Assumption | Confidence | Test | If it fails |
|---|---|---|---|---|
| A1 | The decision moment, not the shop, is where most avoidable waste is created | Low | Interviews + a short waste diary | Shift scope to purchasing or storage |
| A2 | Photo capture is materially cheaper than manual entry | Low | Timed comparison with paper and a competitor | Drop capture as the core; consider a simpler intervention |
| A3 | At least one Tamil Nadu living arrangement has both the problem and the authority to act | Low | Interviews across flat, family and hostel | Change segment or withdraw |
| A4 | Honest uncertainty is acceptable rather than annoying | Medium-low | Prototype comprehension test | Simplify or reconsider the product |
| A5 | A measurable waste reduction is plausible within a 4–6-week pilot | Low | Power calculation and literature range | Report directional findings only |
| A6 | The team can implement recognition and safety guardrails credibly by the deadline | Unknown | Feasibility spike after authorization | Narrow the demo to a clearly labelled prototype |

**Project-level kill criteria:** if D1–D3 fail, or if a hands-on test shows an existing app completes the same task at similar or lower effort in the target setting, the honest response is to reframe or stop — not to add features.

---

## 12. Open questions for the user

1. **Audience:** weeknight household cook, shared-kitchen student, or both? Catered-hostel residents may not fit an app at all.
2. **Location:** test in Chennai (convenient), elsewhere in Tamil Nadu, or online-only?
3. **Scope at the hackathon:** a working prototype of capture → suggest → coach, or a narrower, better-tested slice (for example suggestions only)?
4. **Evidence appetite:** how much time is available for 5–8 short interviews before 10 December 2026? Without them, Define remains a hypothesis document.
5. **Safety review:** is there access to a food-safety or nutrition professional for a short review?

---

## 13. Status and next steps

- **Done:** eight desk-research tasks; cross-task synthesis; Empathize review; this working problem definition with POVs, personas, journeys, feature hypotheses and success criteria. **Define was accepted by the user on 4 December 2026 (“locked in”).**
- **Not done:** local interviews or observation, hands-on competitor tests, qualified safety review, audience or location selection, prototype, impact measurement.
- **Next:** Ideate is drafted at [03-ideate.md](./03-ideate.md) (concept comparison and a convergence proposal awaiting the user). **No Prototype, code, build or submission is authorized.** Deadline context: submissions close **10 December 2026, 5 p.m. EST = 11 December, 3:30 a.m. IST**; verify before entry.
