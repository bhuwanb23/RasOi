# docs/manual — Manual testing & submission program

RasOi is verified two ways: **machine gates** (`tsc`, `verify:phase-c`, `verify:phase-d`, migrations, lint, and export) and **human gates** (this folder). Machines can exercise source behavior; only a person on the release APK can prove the product is true to the demo video and to judging.

**Status legend:** UNRUN = nobody has done it · PASS/FAIL = recorded on a device · UNMEASURED = instrument couldn't capture it (report honestly, never estimate).

| # | File | What it covers | Needs |
|---|---|---|---|
| 00 | `00-hackathon-compliance.md` | Is this entry valid for Green Shift Hacks? Requirements, eligibility, verdict, disqualifying risks | Web-verified 7 Dec 2026 |
| 01 | `01-environment-and-build.md` | Repo state, install, EAS release build, APK install, device-info table | Your machine + Expo account |
| 02 | `02-smoke-test.md` | 5-minute go/no-go after install | Demo phone |
| 03 | `03-device-test-program.md` | Detailed procedures for the E7 Tests 1–9 (the run sheet itself is `../E7-physical-test.md`) | Demo phone |
| 04 | `04-performance-measurement.md` | P.1–P.10 with `adb` commands; what to do with misses | `adb`, demo phone |
| 05 | `05-accessibility-reduced-motion.md` | TalkBack, font scaling, reduced motion, haptics, touch targets | Demo phone |
| 06 | `06-notifications-manual.md` | Grant/deny paths, scheduling evidence via dumpsys, snooze, ≤1/day | Demo phone |
| 07 | `07-failure-injection.md` | FI-1…FI-12 failure injection matrix | Demo phone |
| 08 | `08-regression-checklist.md` | Re-run minimum set after any fix | Any fix |
| 09 | `09-defect-log-template.md` | Defect format + known-issue register (KI-01…KI-08) | — |
| 10 | `10-release-readiness.md` | Pre-submission gate, apk size, screenshots, F.10 checklist | Everything |
| 11 | `11-judging-impact-evidence.md` | Environmental-Impact criterion evidence map (what you may/may not claim) | — |
| 12 | `12-devpost-submission-checklist.md` | The actual form, field by field, with paste-ready story corrections | Devpost account |

**Reading order for the submit week:** 00 → 01 → 02 → 03 (+`../E7-physical-test.md`) → 04 → 05 → 06 → 07 → 08 as needed → 09 → 10 → 11 → 12.

**Honesty notes baked into this program:** notification delivery is UNVERIFIED until a device proves it; the EAS APK is 145.3 MB (build `e4529ed6`), while performance targets remain unmeasured; zero field users exist; no impact claim beyond “counts what you log, labels estimates honestly” is permitted anywhere, including this folder. The release artifact and machine/human split are summarized in [../release-evidence.md](../release-evidence.md).
