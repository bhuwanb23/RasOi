# 00 — Hackathon compliance: is RasOi a valid Green Shift Hacks entry?

**Checked against the live Devpost page on 7 Dec 2026** (`https://green-shift-hacks.devpost.com/`, `/rules`, `/details/dates`, `/updates`). This file is the verdict + the gap map. It is not legal advice; the organizer's decisions are final.

## The hackathon, as published

| Fact | Published value |
|---|---|
| Theme | "Build practical technology for a more sustainable future." |
| Scope | Reduce waste, conserve energy/water, lower-impact choices, repair/reuse, climate info, local systems |
| Format | Online, public, beginner-friendly, social good |
| Eligibility | Students only; above age of majority; companies/professionals excluded; teams ≤ 4 members |
| Originality | Original work created during the event period (submissions opened 18 Oct 2026); credited open-source tools/datasets may be used |
| Requirements | Working prototype + clear sustainability goal; complete Devpost page: project story, all team members, demo video or walkthrough, source code or clear build instructions |
| Story must cover | Problem · intended users · approach · expected environmental benefit · tools used · limitations; data you have permission to share |
| Judging (only published criterion) | **Environmental Impact** — "How clearly the project reduces waste, emissions, resource use, or environmental harm." |
| Prize | $125 cash, one "Green Shift Grand Prize" |
| Deadline | **10 Dec 2026 @ 5:00 PM EST = 11 Dec 2026 03:30 IST** ("3 more days" per the page on 7 Dec) |
| Winners | 16 Dec 2026 @ 5:00 PM EST (per schedule page; re-verify) |

## Verdict: YES — RasOi fits the brief, with conditions

1. **Theme fit is direct, not lateral.** "food" is an explicitly named category; household food waste is a documented Indian and global harm. RasOi is not awareness content — it is a working prototype that helps a household *act* on expiry risk (log → cook → measure), which is exactly the "make sustainability actionable, measurable, possible" bar.
2. **Judging fit (Environmental Impact) is our strongest leg.** Every visible number in the app is either (a) an exact count of what the household logged, or (b) a labelled estimate with denominators. The story must foreground *mechanism* (remind → prioritise → cook → log → verify), not aspiration. See `11-judging-impact-evidence.md`.
3. **Originality window.** All build phases are dated 4–7 Dec 2026 — inside the event period (opened 18 Oct 2026). The user's design/research docs are also inside. Pre-existing inputs, all credited in-repo or in the story: OWID (CC BY), Poore & Nemecek (2018), UNEP FWIR 2024 (cite-only), Expo/RN/TypeScript open-source stack.
4. **Eligibility — unverifiable from here, the user must confirm:** student status, age of majority, team composition (all team members must be listed on the Devpost page), ≤4 members. If any teammate is not a student, they are ineligible to participate.
5. **No fabricated-metric risk in the submission path** as currently drafted (F.4 draft tags unverified items `[USER]`). The remaining verification is small: one FWIR figure (verified — see below), one personal beat, repo + video links.

## Requirement-by-requirement status

| Requirement (published) | Status | Evidence / gap |
|---|---|---|
| Working prototype | **Code-complete, never run on hardware** | `master` @ 7ecbb3a; `tsc`, `verify:phase-c`, `verify:phase-d`, Metro export green as of 7 Dec; E.7 device script exists but is unrun |
| Clear sustainability goal | Done — in README + story draft | "reduce household food waste by making expiry actionable" |
| Complete Devpost project page | **Missing — user's Devpost account** | Story draft `F4-devpost-story-draft.md`; needs repo link, video link, team, final pass |
| Project story | Draft, 10 sections, honesty-tagged | `green-shift-hacks/planning/F4-devpost-story-draft.md` |
| All team members | **Missing — user must list** | Unknown from workspace; cannot be invented |
| Demo video or walkthrough | **Missing — needs device recording** | Script `F1-demo-video-script-draft.md`; ≤2:00; airplane mode visible |
| Source code or clear build instructions | **Public repo live** | `https://github.com/bhuwanb23/RasOi.git` (public, `main`); MIT at repo root (`LICENSE`) and `RasOi/LICENSE`; build instructions in README and `docs/manual/01` |
| Problem / users / approach / benefit / tools / limitations | All present in draft + README | Missing only the FWIR token → now verified: **UNEP FWIR 2024: ≈78.2 Mt household food waste in India (2022), 55 kg/capita/yr, medium confidence** |
| Data permission | OK | OWID CC BY (credited); Poore & Nemecek via OWID; FWIR cite-only; seed data is in-project estimates labelled `(est.)`; ரசோய் recipes are original ("RasOi curated recipe" label) |
| Credit open-source tools | OK | Stack listed in story §8 |
| Judges' criterion coverage | Partially ready | See `11-judging-impact-evidence.md` — impact *claims* must stay inside what the app actually shows |

## Disqualifying-risk audit (self-inflicted wounds to avoid)

- **Claiming unmeasured impact.** Any sentence like "RasOi reduces waste by X%" or "saves ₹Y" is both unprovable and against the honesty rules. The submission must say: the app *counts* what you log; direction-of-change is the hypothesis, unproven.
- **Safety claims.** "Fresh" / "safe to eat" / "still good" — absent from the app; keep absent from the story. "When in doubt, discard" stays.
- **Wrong eligibility.** Non-student teammate, or professional organization participation.
- **Late submission.** 11 Dec 03:30 IST is 10 Dec 17:00 EST — do not treat 10 Dec evening IST as "same day". Internal target 9 Dec EST.
- **Missing links.** Repo private/absent, video private/absent, Devpost page incomplete (Devpost auto-flags incomplete projects; incomplete entries may not be judged).
- **Unapproved marks.** ரசோய் name check was flagged in research (name-collision risk noted) — submission proceeds with the name but the collision note stays in the decision log.

## What this check cannot do
It cannot verify Devpost renders the page correctly, that the video plays, that the repo push succeeds, or that the user is a student. Those are the user-side steps in `12-devpost-submission-checklist.md`.
