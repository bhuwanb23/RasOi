# 10 — Release-readiness checklist (before submission)

Everything on this page is either a precondition for the demo video, or part of the submission. Checked items are backed by repository or build evidence; unchecked items require a human with the release APK. The production artifact is documented in [release evidence](../release-evidence.md).

## A. Build & install
- [x] Machine gates recorded: typecheck · verify:phase-c · verify:phase-d · migrations · lint · Android export. Device gates below remain UNRUN until recorded against the release APK.
- [ ] Release/preview APK installed on the demo phone; smoke (02) = 9/9
- [x] EAS artifact size recorded: **145.3 MB** (`e4529ed6`, 10 Dec 2026); README estimate replaced with the real number and artifact link
- [ ] `expo export --platform android` exit 0 on the final submitted commit

## B. Manual verification complete
- [ ] E7 device script Tests 1–9 executed; every row has PASS/FAIL/N-A + note
- [ ] Performance P.1–P.10 measured; misses triaged (fix or disclose)
- [ ] Accessibility pass (05): TalkBack reachable, font-largest layout OK, reduced-motion honoured, haptics sane
- [ ] Notifications (06): grant/deny paths + scheduling evidence (dumpsys) or explicit UNVERIFIED line
- [ ] Failure injection (07): FI-1..FI-12 all PASS or triaged
- [ ] Regression (08) green after any last-minute fixes
- [ ] Decision log appended ("latest, NN") with the E7 result lines

## C. Assets for the submission
- [ ] 4–6 screenshots from the release build (onboarding · type-to-add · pantry Use-Today · cook tonight · impact · settings) — do not fabricate these
- [ ] Demo video ≤ 2:00 recorded per `F1-demo-video-script-draft.md` (airplane mode visible; no banned phrases; H.264 1080p; uploaded somewhere that streams — Devpost video or YouTube unlisted)
- [ ] FWIR 2024 line verified & inserted: "UNEP Food Waste Index Report 2024: ≈78.2 Mt household food waste in India (2022), 55 kg/capita/yr, medium confidence" — with citation, not paraphrase-as-fact
- [ ] One real personal beat for the story §1 (your kitchen, your interview) — never invented
- [x] Repo pushed public — `https://github.com/bhuwanb23/RasOi.git` (`main`, public) · MIT is present at root and app paths
- [x] Root README includes the current APK link and explicitly states that screenshots are still a human release-build gate

## D. Submission mechanics (F.10 — you, on Devpost)
- [ ] Project created under the Green Shift Hacks challenge
- [ ] Story pasted (final F.4 — every `[USER]` token replaced; ban-phrase checklist ticked)
- [ ] All team members listed (each must be an eligible student)
- [ ] Video attached/linked & plays in incognito
- [ ] Repo link works in incognito (or access granted to judges)
- [ ] "Built with" list accurate
- [ ] Limitations section included, unabridged
- [ ] Submitted BEFORE 10 Dec 17:00 EST — set a literal alarm for 04:00 IST 10 Dec
- [ ] Confirmation screenshot saved; Green Shift Hacks marks it submitted

## E. If something fails the night before
- Build broken → use the last known-good artifact recorded in [release evidence](../release-evidence.md) and disclose the exact commit/build in Limitations.
- Video not done → a clear walkthrough of the working app beats an unfinished cinematic cut; the requirement is "demo video **or walkthrough**".
- Repo blocked → private repo + judge access grant, or a detailed build-instructions section in the story; never submit with neither.
