# 09 — Defect log template

Copy this file per defect into `docs/manual/defects/` (or a shared doc). Severity rules:

- **Critical** — crash, data loss, half-written rows, wrong safety information, banned-claim copy shipped (₹ saved / "fresh" / etc.), release blocker.
- **Medium** — UI glitch, wrong color/contrast, misalignment, jank, wrong copy tone (non-banned), accessibility miss.
- **Low** — cosmetic, rare edge case, copy nit. Document as known issue; don't block.

```
BUG-NN: [screen] [E7/manual step id] [one-line description]
  Build: <preview|production> · commit <sha> · Android <version> · <phone model>
  Repro:
    1.
    2.
  Expected:
  Actual:
  Severity: Critical | Medium | Low
  Fix commit: <sha or "pending">
  Regression re-run (08): PASS/FAIL
  Decision-log entry: latest, NN
```

## Known-issue register (ship with the submission if unfixed)
| ID | Summary | Severity | Disposition |
|---|---|---|---|
| KI-01 | Notification delivery unverified on device | Medium (process) | Disclose in Devpost Limitations unless verified before submit |
| KI-02 | Tamil item names hidden (reviewer unsigned) | — | By design; disclosure in Data Sources |
| KI-03 | தங்கல்/ ரசோய் name-collision risk | Low (brand) | Noted in research; proceeds |
| KI-04 | CO₂e factors are global means, not India-specific | — | By design; disclosed in app + story |
| KI-05 | Prices are Dec-2026 estimates, not live | — | By design; labelled (est.) everywhere |
| KI-06 | EAS bundle size unknown until release build | Low | Replace ~22 MB with EAS output |
| KI-07 | 22 npm audit findings (17 moderate, 3 high) | Low (dev deps; Expo SDK 58 pins) | Not user-facing; do not `npm audit fix --force` (breaking) |
| KI-08 | undoOutcome mid-flight crash may leave stale row until resync | Low (documented, accepted) | Noted in code + failure matrix (FIG 13) |
