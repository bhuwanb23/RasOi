# 08 — Regression checklist (run after ANY fix)

Any defect fix — even a one-line copy change — re-runs this minimum set. The manual testing is only trustworthy if a fix can't silently break a cousin path.

## Minimum set (~10 minutes)
- [ ] Smoke 02 = 9/9 again
- [ ] The specific defect's repro steps now PASS
- [ ] Pantry add → Used → UNDO loop clean (E7 3.2–3.5)
- [ ] Cook path idempotent: tap "I cooked this!" twice → second says already recorded (E7 5.8)
- [ ] Impact numbers match hand-computed expectation from Test 4 (2 of 3; ₹2 est.; 0.04 kg)
- [ ] Settings Data Sources + Limitations still verbatim ("When in doubt, discard." present)
- [ ] Airplane-mode write path clean (FI-4)
- [ ] Reduced-motion path: rows vanish instantly, chip tone instant (5.3)
- [ ] Tossed snackbar still grey with no guilt copy (E7 3.7)
- [ ] No Tamil glyphs anywhere visible (TAMIL_NAMES_VERIFIED=false)
- [ ] `npm run typecheck && npm run verify:phase-c && npm run verify:phase-d` all green
- [ ] `npx expo export --platform android` exit 0

## Full re-run triggers
Re-run E7 Tests 1–9 + 04/05/06 entirely if the fix touches: SQLite schema or queries · stores' loadFromDB/refresh paths · shelf-life/scoring/impact engines · notifications scheduling · outcome/UNDO flows · app.json/EAS config · theme tokens.

## Record
One line per checkbox in the defect entry: PASS / FAIL / N-A + date + build hash.
