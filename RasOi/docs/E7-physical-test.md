# E.7 — Physical-Device Test

**Status: UNRUN until a human records results against the 1.0.0 EAS production APK.** The APK exists; its existence does not count as device validation. Full spec Script Parts 1–9 are reproduced here.
The build to test is the **EAS release build** (not `expo start` dev mode — Metro hides splash timing, bundling, and cold-start costs). Use build `e4529ed6`, version `1.0.0`, version code `7`. Airplane mode must be ON for everything except optional network checks, which are out of scope here.

How to use: for every row write **PASS**, **FAIL**, or **N/A**, plus one line of what you saw. A row with no verdict has not been tested. After the run, append the results to `green-shift-hacks/planning/decision-log.md` as a new "latest, NN" entry — **do not claim any of this in Devpost/submission until every row here is PASS on a real device.**

Device info to record first:

| Field | Value |
|---|---|
| Phone model (the ₹10–15k demo handset) | |
| Android version / API level | |
| Build profile / commit hash | |
| Free storage before install | |
| Date & time of run | |

---

## Test 1 — Clean install & onboarding

| # | Step | Expected | Verdict | Notes |
|---|---|---|---|---|
| 1.1 | Uninstall the app (or wipe app data) if previously installed. Install the release build. Airplane mode ON. | App installs; no permission prompts at install time beyond the declared ones | | |
| 1.2 | Cold-start the app | Splash → **Onboarding slide 1: "Your Kitchen, Less Waste"** | | |
| 1.3 | Swipe / Next to slide 2 | **"No Accounts. No Cloud."** — no sign-in, no account prompt anywhere | | |
| 1.4 | Slide 3, tap the CTA | CTA reads **"Add Your First Item"** → lands on **Type-to-Add** | | |
| 1.5 | Press hardware Back during onboarding | Nothing happens (back suppressed); user cannot land on a broken screen | | |
| 1.6 | Force-kill the app, relaunch | Lands on **Home**, NOT onboarding | | |

## Test 2 — Type-to-Add (B.6)

Preparation: nothing in the pantry (fresh install state from Test 1).

| # | Step | Expected | Verdict | Notes |
|---|---|---|---|---|
| 2.1 | On Type-to-Add, look at the category rows | Categories shown: **VEGETABLES · FRUITS · STAPLES · COOKED DISHES** | | |
| 2.2 | Type `tom` | **Tomato** appears in results (substring match) | | |
| 2.3 | Look at each result row | Spec expects a **Tamil name visible** — *NOTE (E.4 decision, 6 Dec): Tamil names are hidden app-wide until a Madurai-register Tamil speaker signs all 50. If the release still hides them this row is EXPECTED-FAIL against the old spec wording; record PASS only if a reviewer has since signed off and `TAMIL_NAMES_VERIFIED` was flipped. Log whichever is true — do not silently tick.* | | |
| 2.4 | On the Tomato row, toggle storage **Counter ↔ Fridge** and watch the preview | Preview switches; fridge estimate is LONGER than counter (Tomato ~10 d fridge / ~3 d counter; milk ~3 d fridge; coriander ~4 d fridge). Counter shorter than fridge — spec math. | | |
| 2.5 | Tap add | Confirmation **"Tomato added ✓"**; row appears in the pantry | | |
| 2.6 | Add **Coriander** (~4 d, fridge) and **Milk** (~3 d, fridge) the same way | Both added; snackbars confirm each | | |
| 2.7 | Go Home | **Use Soon chips** show the due items (milk first — shortest fuse) | | |

## Test 3 — Inventory & outcomes (B.5)

| # | Step | Expected | Verdict | Notes |
|---|---|---|---|---|
| 3.1 | Open Pantry with the 3 items from Test 2 (+ tomato ~10 d) | Three urgency-grouped sections render (`Use today` / `Use this week` / `Looking good`) | | |
| 3.2 | On the coriander row, **swipe right** | 4 outcome buttons reveal: ✅ Used · 🧊 Freeze · 📦 Still have · 🗑️ Tossed | | |
| 3.3 | Tap ✅ Used | Row slides out + snackbar **"Coriander → used ✓ · ~₹2 (est.)"** with an **UNDO** action | | |
| 3.4 | Wait without tapping | Snackbar **auto-dismisses after 5 s** | | |
| 3.5 | Undo is available during that window | UNDO returns the item to the pantry (snackbar or state change visible) | | |
| 3.6 | Freeze the milk (swipe right → 🧊 Freeze) | Milk moves to the **❄️ FROZEN** section with a frozen chip | | |
| 3.7 | Toss the tomato (swipe right → 🗑️ Tossed) | **Neutral-grey snackbar, no guilt copy** ("Tossed logged" style — never an error/red tone); row slides out | | |
| 3.8 | With the frozen milk still present, empty every other section | EmptyState is **NOT** shown (frozen item exists ⇒ pantry is not empty) | | |

## Test 4 — Impact Dashboard

| # | Action | Expected | Verdict | Notes |
|---|---|---|---|---|
| 4.1 | Navigate to Impact tab | Numbers appear | | |
| 4.2 | Check "Items used" | **"2 of 3"** (Coriander used + Milk frozen = 2 of 3; frozen counts in the numerator per C.3) | | |
| 4.3 | Check "Food cooked" | **"~₹2 (est.)"** (only Coriander used; 100 g × ₹20/kg = ₹2) | | |
| 4.4 | Check "CO₂e range" | **"~0.0 – 0.04 kg (est.)"** — 100 g coriander × 0.40 CO₂e/kg = 0.04 kg; the display now keeps 2 decimals for < 0.1 kg (E.8 `formatCO2e`) | | |
| 4.5 | HOW WE CALCULATE section | Visible, readable, plain language | | |
| 4.6 | Weekly tally | Current week shows: Used 1, Frozen 1, Tossed 1 | | |

## Test 5 — Recipe flow

| # | Action | Expected | Verdict | Notes |
|---|---|---|---|---|
| 5.1 | Add 3 new items: Coriander, Coconut, Green Chili | All added successfully | | |
| 5.2 | Navigate to Home | Cook This First shows a recipe using Coriander (most urgent) | | |
| 5.3 | Tap "See Recipe" (or the recipe) | Recipe Detail opens | | |
| 5.4 | "Uses from your pantry" section | Matched inventory items with urgency colors | | |
| 5.5 | "You'll also need" section | Remaining ingredients (salt, urad dal, oil) | | |
| 5.6 | Steps visible | Steps readable | | |
| 5.7 | Source line | "Source: RasOi curated recipe" | | |
| 5.8 | Tap "I cooked this! 🎉" | Snackbar "Great! Logging as used ✓"; matched ingredients marked used in inventory | | |
| 5.9 | Navigate to Impact | Numbers updated to reflect new used items | | |
| 5.10 | Tap "More Recipes →" from Home | Recipe Suggestions screen, ranked list | | |

## Test 6 — Settings & Data sources

| # | Action | Expected | Verdict | Notes |
|---|---|---|---|---|
| 6.1 | Navigate to Settings (gear icon on Home) | Settings screen loads | | |
| 6.2 | Scroll to DATA SOURCES & METHOD | Poore & Nemecek citation visible, complete | | |
| 6.3 | Scroll to LIMITATIONS | Limitations list visible; "When in doubt, discard." wording present; food safety first | | |
| 6.4 | Toggle "Expiry reminders" OFF | Switch moves, no crash | | |
| 6.5 | Toggle back ON | Switch restores | | |

## Test 7 — Airplane mode run

| # | Action | Expected | Verdict | Notes |
|---|---|---|---|---|
| 7.1 | Enable airplane mode | Visible in status bar | | |
| 7.2 | Kill the app completely | App closes | | |
| 7.3 | Reopen app | Home loads with existing data. No crash. No "no internet" error. | | |
| 7.4 | Add an item (Type-to-Add) | Works. No network calls needed. | | |
| 7.5 | Check Cook This First | Recipe appears (from curated set). No loading error. | | |
| 7.6 | Open recipe detail | Full recipe visible. Offline. | | |
| 7.7 | Tap "I cooked this!" | Outcome logged. Snackbar confirms. | | |
| 7.8 | Check Impact Dashboard | Updated numbers. All works offline. | | |
| 7.9 | Navigate to Recipe Suggestions | Curated recipes shown. AI card disabled: "Needs internet connection." | | |
| 7.10 | Screen-record this sequence | Saved for the demo video | | |

## Test 8 — Edge cases

| # | Action | Expected | Verdict | Notes |
|---|---|---|---|---|
| 8.1 | Remove all items (swipe left → Remove on each) | Pantry shows EmptyState. Home shows EmptyStates. | | |
| 8.2 | Add same item twice quickly | Second add triggers warning Snackbar: "already added today. Add another?" | | |
| 8.3 | Add 20 items rapidly | All appear in Inventory, sorted by urgency. No jank on scroll. | | |
| 8.4 | Kill app while Quick-Add Sheet is open | On reopen, app loads Home normally. Sheet state lost (expected). | | |
| 8.5 | Tap "I cooked this!" when matched items are already used | No crash. No duplicate outcome writes (idempotent). | | |

## Test 9 — Scan tab (Mirage status)

| # | If D.1 | Action | Expected | Verdict | Notes |
|---|---|---|---|---|---|
| 9.1 | PASSED | Tap Scan tab | Camera opens | | |
| 9.2 | PASSED | Take photo of test items | Loading state → Scan Results with identified items | | |
| 9.3 | PASSED | Confirm and add | Items added to inventory | | |
| 9.1 | FAILED | Tap Scan tab | Type-to-Add screen opens (same as B.6) | | |

(D.1 has NOT passed as of 6 Dec 2026 — expect the 9.1/FAILED route; record which one actually happens.)

## Defect tracking (fill during the run)

For each failure, keep one entry:

```
BUG-01: [Screen] [Step] [Description]
  Expected: ...
  Actual: ...
  Severity: Critical / Medium / Low
  Fix by: Day 4 PM / Day 5 AM / Post-hackathon
```

**Critical** (app crash, data loss, wrong safety info) → fix before Day 5. **Medium** (UI glitch, wrong color, misaligned text) → fix if time allows. **Low** (minor polish, rare edge case) → document as known issue, skip.

---

## Day-4 performance checklist (same run, same phone, release build)

Measure (stopwatch/logcat/simple markers are fine — record the numbers):

| # | Check | Target | Result | Verdict |
|---|---|---|---|---|
| P.1 | Cold start: tap icon → Home interactive | < 3 s | | |
| P.2 | Home renders 7 items | < 500 ms (see splash hide marker) | | |
| P.3 | Scroll 20+ rows, one hard fling | 60 fps, no dropped-frame jank | | |
| P.4 | Pantry search: type 5 chars | filters instantly, no visible lag | | |
| P.5 | Outcome sheet open → interactive | < 200 ms | | |
| P.6 | Outcome tap → row visibly gone | ≈ ≤ 180 ms exit animation, feels instant | | |
| P.7 | Impact dashboard fully rendered | < 500 ms | | |
| P.8 | Cook-Tonight suggestions list | < 300 ms | | |
| P.9 | Peak memory (dumpsys meminfo) | < 150 MB | | |
| P.10 | SQLite DB size after full seed | ≤ 1 MB | | |

## Also verify while the phone is in your hand (from Phase E/E.2 — never device-tested)

- Splash → Home: splash does not flash or hang (fail-safe hides at 10 s worst case).
- System **Remove animations** ON (Settings → Accessibility) ⇒ no slides/springs run anywhere; UrgencyChip changes tone instantly; dot strip is static.
- Haptics: capture FAB (only if Phase D flags ever flipped — default build has no camera) is NOT reachable; Type-to-Add success fires a light tick; outcome taps tick appropriately (used = success, others = light, tossed never error-ish); UNDO = medium. A phone with no vibration motor must not crash.
- Notification permission: grant and deny paths render correctly in Settings (switches grey + note when OS-denied). Delivery itself remains **unverified** — record it as such.
- App in backgrounded state for the 5 s UNDO window, then reopened — snackbar state behaves sanely.

## Result lines to copy into decision-log.md after the run

> Device: <model>, Android <version>, build <commit/profile>, date <date>. Tests 1–9: <PASS/FAIL counts per group>. Performance P.1–P.10: <each>. Reduced-motion & haptics: <PASS/FAIL>. Failures: <list or "none">. **Release-build bundle size (EAS): <MB for APK / AAB> — supersede the ~22 MB estimate in README.** Notification delivery: still unverified unless observed firing.
