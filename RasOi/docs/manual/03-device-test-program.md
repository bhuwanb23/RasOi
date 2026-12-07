# 03 — Device test program (detailed procedures)

The run sheet itself lives in `docs/E7-physical-test.md` (Tests 1–9 + defect log + result-lines for the decision log). This file is the **procedure detail** E7 assumes but doesn't spell out — how to actually do each manual action correctly, and the traps to avoid. Read E7 first, follow it row by row, and use this file as your hands.

## How to use
1. `01-environment-and-build.md` green → 2. `02-smoke-test.md` 9/9 → 3. E7 Tests 1–9 in order → 4. `04-performance-measurement.md` → 5. `05-accessibility-reduced-motion.md` → 6. `06-notifications-manual.md` → 7. `07-failure-injection.md` → 8. log results → 9. `10-release-readiness.md`.

---

## A. Airplane-mode discipline
- Toggle airplane mode from Quick Settings, not from within the app. The status-bar icon must be visible in every wide-shot recording (this is also a demo-video requirement).
- Some phones (MIUI/custom skins) keep Wi‑Fi on in airplane mode. Verify the actual radio: open Chrome → any page → must fail. If Wi‑Fi persists, disable it manually too; the test claim is "no network", not "airplane icon shown".
- GPS may stay on — irrelevant; the app never requests location.

## B. Type-to-Add (E7 Test 2) — procedure detail
- Category chips: VEGETABLES · FRUITS · STAPLES · COOKED DISHES must all render. Count them; don't eyeball.
- Substring match: typing `tom` must surface Tomato; `cor` must surface Coriander; `mi` will match many rows — that's expected and fine.
- Tamil rows: with `TAMIL_NAMES_VERIFIED=false`, **no Tamil text may appear anywhere** — not in rows, not in search results, not in snackbars. If Tamil glyphs appear, that is a defect (the hidden-names branch is supposed to be shipping).
- Storage toggle recomputes the preview **without touching the DB** — flip Counter↔×5 times, the preview must track instantly. This exercises the pure engine; no writes happen until "Add".
- Test 2.6 (coriander + milk): after both adds, Home's Use Soon shows milk before coriander (shorter fuse first) — if the order is wrong, log a Medium defect with both items' expected/actual dates.

## C. Pantry & outcomes (E7 Test 3) — procedure detail
- Swipe mechanics: the 4 outcome buttons reveal under the row; a full swipe WITHOUT tapping a button must **not** log anything. Verify by re-opening the row and confirming it's still active.
- ✅ Used → snackbar shows: item name, ₹ (est.) value, `(est.)` suffix, UNDO action. The snackbar must auto-dismiss at 5 s — count out loud; don't eyeball "about right".
- UNDO (Test 3.5): tap it; the item must reappear in the pantry with its **original** `added_date` (not today — the expiry must be correct, not reset). Check the expiry date on the row.
- Freeze (Test 3.6): item must appear in the FROZEN section with a frozen chip; its expiry must extend per the freezer table (not "today + counter days"). This exercises the expiry-recompute path from the **original** add date.
- Tossed (Test 3.7): the snackbar must be neutral grey, never red/amber, and must contain no guilt wording. Read the literal copy; quote it in the log.
- Empty-state interplay (Test 3.8): frozen item present ⇒ generic "pantry is empty" must NOT render. Correct copy is the frozen-aware empty state (states that milk is frozen elsewhere) — verify wording.

## D. Impact Dashboard (E7 Test 4) — procedure detail
- Work the arithmetic by hand BEFORE reading the screen: items used = used + frozen = 1 + 1 = **2 of 3**; food value = coriander 100 g × ₹20/kg = **₹2 (est.)**; CO₂e = 100 g coriander × 0.40 kg CO₂e/kg = **0.04 kg**; range must render `~0.0 – 0.04 kg (est.)`.
- If the app shows different numbers, the bug is either in the aggregation or in your seed expectations — check `outcomes` via the harness (`verify:phase-c` reproduces these numbers headlessly) before blaming the UI.
- FormatLine check: values < 0.1 kg must print **two** decimals; ≥ 10 prints integer; ₹ ≥ 10,000 prints lakh-scaled (en-IN). Spot-check the formatters against `src/lib/utils/formatters.ts`.
- HOW WE CALCULATE must be legible and plain-language; CO₂e must be labelled a **scenario**, denominator visible. If any copy implies saved/avoided absolutes, log a Critical copy defect (banned claim shipped).

## E. Recipe flow (E7 Test 5) — procedure detail
- After adding coriander + coconut + green chili, Home must rank a coriander-using recipe first (or within the visible top set — score order is deterministic: if coconut/chili are in more recipes, coriander wins only if it's in the top card; note what you see).
- Recipe Detail: "Uses from your pantry" with urgency colors; "You'll also need" listing the rest (salt, urad dal, etc.); Steps legible; Source line reads exactly **"Source: RasOi curated recipe"**.
- "I cooked this!" → snackbar → inventory flips matched items to used in ONE transaction (E5.5/E5.8 in E.7). Verify by: (a) Pantry shows them gone from active; (b) Impact counts increased; (c) tap "I cooked this!" **again** → "Already recorded — nothing changed", NOT a crash and NOT double-counted items. This is the idempotency case.
- Recipe Suggestions screen: curated list ranked; AI card present but disabled with network-unavailable copy — **no spinner, no error red, no retry loop**.

## F. Data sources & limitations (E7 Test 6)
- DATA SOURCES section: Poore & Nemecek (2018) citation complete (title, year, via OWID, CC BY note). Copy it verbatim into the log if present; photograph if unsure.
- LIMITATIONS: must include "When in doubt, discard." verbatim and the line about FSSAI use-by dates outranking the app. If missing → Critical (honesty copy is load-bearing for this submission).
- Toggles: flip both ways; app must not crash; state must persist across kill+relaunch (MMKV).

## G. Settings notification switches
- If OS permission was granted earlier: toggles work; if denied at OS level: switches grey out + the system-settings note renders; NO crash, NO silent failure. Test BOTH paths (revoke permission in phone Settings, relaunch, check).

## H. Things the program deliberately does NOT test
- Camera/Mirage (not in this build; `isMirageEnabled()=false`) — Test 9 exists so you can record which branch the build actually ships; expect the type-to-add fallback.
- Gemini card (flag off; also ₹0 quota story) — the AI card must be unreachable; if reachable, `aiConfig.ts` flags were flipped and that is a release blocker.
- Push notifications from a server (none exist by design).
