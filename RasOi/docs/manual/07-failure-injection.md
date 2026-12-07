# 07 — Failure injection (manual)

Proves the "nothing is swallowed" contract from `docs/diagrams/fig-13-failure-matrix.png`. Run each; record PASS/FAIL. Do these AFTER the happy path passes — you need a known-good baseline.

| # | Inject | Expected behavior | How to verify |
|---|---|---|---|
| FI-1 | Force-stop the app mid-add (add Coriander, immediately force-stop from recents before snackbar) | On relaunch: item either fully present or fully absent — never half-written (BEGIN/COMMIT atomicity) | Relaunch, check pantry count vs expectation; typecheck of DB not required |
| FI-2 | Force-stop mid-UNDO window | Outcome row consistent on relaunch; item either used or active | Relaunch → Pantry + Impact agree with each other |
| FI-3 | Deny notifications at OS level, then use the app | No crash, no nag; switches grey (see `06-notifications-manual.md`) | Visual + dumpsys |
| FI-4 | Airplane mode ON, full write path (add → cook → outcome → undo) | Everything works; zero network errors shown | Screen recording |
| FI-5 | Low storage: fill device to < ~50 MB free, launch | App either launches or fails at SQLite init with the **visible ErrorFallback + retry** — never a silent hang | Free up space after |
| FI-6 | Corrupt the DB? **Do not attempt on the only device's only copy** — instead verify the code path exists (`_layout.tsx` onInit reject → ErrorFallback renders; read the component once) | Code-path inspection is acceptable evidence for this row; device repro NOT required | Read source; check ErrorFallback copy |
| FI-7 | Kill app while Quick-Add sheet open | Relaunch → Home renders normally (sheet state is memory-only, lost by design) | Relaunch |
| FI-8 | Double-tap "I cooked this!" rapidly | One set of outcome rows; second tap → "Already recorded — nothing changed"; impact counts unchanged | Impact before/after; row counts |
| FI-9 | Double-add same item quickly (two taps < 1 s apart) | Warning snackbar "…was already added today. Add another?" — adds only on explicit confirm | Pantry row count = 1 |
| FI-10 | Background for 5 s during snackbar, reopen | UNDO window behaves sanely; no phantom rows | Visual |
| FI-11 | Toggle storage Counter↔Fridge rapidly during preview | Preview recomputes, no crash, no DB writes until Add | Visual + DB check (pantry count unchanged) |
| FI-12 | OS dark mode ON | App uses light Material theme (userInterfaceStyle light); nothing renders black-on-black | Visual |

Severity: crash/data-loss → Critical → stop, fix, re-run `08-regression-checklist.md`. UI glitch → Medium. Copy nit → Low.
