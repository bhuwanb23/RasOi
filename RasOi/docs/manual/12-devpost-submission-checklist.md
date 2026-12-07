# 12 — Devpost submission form: every field, filled honestly

Use at F.10 (day of submission). Devpost's Green Shift Hacks page requires: project story, team members, demo video **or walkthrough**, source code or clear build instructions. Everything below is paste-ready except the `[USER]` tokens, which only you can supply.

## Form fields

| Field | Content |
|---|---|
| Project name | **RasOi — the use-it-first kitchen** |
| Tagline (≤ ~80 chars) | "Offline kitchen app that tells Indian homes WHICH ingredient to cook tonight — before it's binned." |
| Theme/category | Social good / climate (Green Shift Hacks) |
| Built with | Expo · React Native · TypeScript · expo-router · expo-sqlite · Zustand · react-native-mmkv · React Native Paper (MD3) · expo-notifications · EAS |
| Links | Repo: `[USER — public URL]` · Video: `[USER — unlisted YouTube/Devpost URL]` · Live demo: N/A (Android APK; say so) |
| Tagline-2 (summary) | "Log groceries by storage class; RasOi ranks 30 curated South Indian recipes by what expires first, logs the outcome in one tap, and shows exactly three labelled impact numbers — all offline." |

## Story (final pass = replace F.4 draft)
Sections 1–10 as drafted in `green-shift-hacks/planning/F4-devpost-story-draft.md`, with these corrections applied:

1. §3 Stack: **React Native 0.88.1** (not "0.83-ish"), Expo SDK 58, `PRAGMA user_version = 7` migrations (v1→v7).
2. §3 Verification: append "as of the submitted commit: `tsc` clean · verify:phase-c ALL GREEN · verify:phase-d ALL GREEN · `expo export --platform android` exit 0; release-build device run per `docs/manual/03` (link or summarise honestly — if E7 is not complete, say "pre-submission device checklist still running; see Limitations").
3. §9 Links: replace track line — **there is no track; judging is a single criterion (Environmental Impact)** — delete it. Add: license MIT (© RasOi contributors).
4. §2 headline numbers: today's Impact screen computes "items used (used+frozen) of tracked", "value of food cooked from stock `(est.)`", "CO₂e scenario range `(est.)`, 0.0–upper bound". Do not add other metrics.
5. Limitations: unabridged. Add: "On-device notification delivery and performance were not verified before this deadline unless the attached video shows them (it does/doesn't — pick truthfully)."
6. Stat line (replaces the FWIR token): "UNEP Food Waste Index Report 2024 estimates ≈78.2 million tonnes of household food waste in India per year (2022, 55 kg/capita/yr, medium confidence) — the scale of the problem this app makes actionable at kitchen scale."

## Ban-phrase checklist (run on the final pasted story text)
`88.6` · `77%` · `zero Indian` · `₹ saved` · `km` · `95% Android` · `74 ms` · `still fresh` · `safe to eat` · `saves` · `validated` · `peer-reviewed` — each must have **zero** hits except intentional negations.

## Judging self-check (see `11-judging-impact-evidence.md`)
- [ ] First paragraph names the harm (FWIR 2024, cited) and the mechanism (make expiry decision-visible)
- [ ] The video shows one complete add→cook→log→measure arc
- [ ] Impact screen shown lingering; `(est.)` suffixes in frame
- [ ] Airplane-mode status bar visible in one shot
- [ ] No claim exceeds what the app demonstrates

## Eligibility block (user must confirm)
- [ ] I am a student of legal age in my country of residence — **confirm**
- [ ] All listed teammates are students; ≤4 total — **confirm + list names**
- [ ] Original work created during the event window — **confirm** (all code commits dated 4–7 Dec 2026; research dated 4 Dec)
- [ ] Green Shift Hacks decisions accepted as final — **confirm**
