# Release evidence

This document separates reproducible machine evidence from checks that require the actual Android release build and a human-held device.

## Artifact

| Field | Value |
|---|---|
| App version | `1.0.0` |
| Android version code | `7` |
| Build profile | EAS `production` |
| Build ID | `e4529ed6` |
| Build date | 2026-12-10 |
| APK size | `145.3 MB` |
| EAS artifact | [Download APK](https://expo.dev/artifacts/eas/8leA_lpW9cijqaPuDH8ZB-z6PAsxALii0KU49NpF1nU.apk) |
| Local copy | `rasoi-v1.0.0-production.apk` when present |

## Machine gates

Run from `RasOi/`:

```bash
npm run typecheck
npm run lint
npm run verify:phase-c
npm run verify:phase-d
npm run verify:migrations
npm run verify:docs
npx expo export --platform android
```

These commands test source-level behavior and bundle/export configuration. They do not prove notification delivery, frame rate, cold-start timing, or the appearance of the release APK on a particular phone.

## Human gates

The following remain unverified until someone records a result on the release APK:

- clean install and the 5-minute smoke path;
- the full E7 tests 1–9;
- cold start, scrolling, memory, and database-size measurements;
- TalkBack, large-font, reduced-motion, touch-target, and haptic checks;
- notification permission and delivery behavior;
- failure-injection and regression checks.

Record PASS, FAIL, or N/A with a note in [E7-physical-test.md](E7-physical-test.md) and append the result to the decision log. Do not convert an unrun human gate into a claim in marketing copy.

## Product limitations

RasOi is not a food-safety tool. Shelf-life values are estimates, CO₂e values are global-average scenarios, and “food cooked from stock” is not money saved. When in doubt, discard.

