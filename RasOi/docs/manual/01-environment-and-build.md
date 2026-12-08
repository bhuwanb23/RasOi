# 01 — Environment, build & install (manual prerequisites)

**Audience:** whoever builds and tests — the user, on their machine and their phone. Nothing here has been run on the demo device yet (that is the point of `docs/E7-physical-test.md`).

## 1.1 Repo state (must be exactly this)

```bash
git clone https://github.com/bhuwanb23/RasOi.git rasoi && cd rasoi/RasOi   # npm project lives in the RasOi/ subfolder
git log -1   # record the SHA you actually test (branch: main)
git status   # expect: clean
```

## 1.2 Node + deps

Node ≥ 22.13.0 (SDK 58 requirement; verified here on `v24.6.0`; v20 only warns). A committed `RasOi/.npmrc` sets `legacy-peer-deps=true` (plain `npm install` otherwise fails on the `cactus-react-native`/`react-native-nitro-modules` peer clash, and EAS cloud builds run bare `npm ci`). The explicit flag is still safe:

```bash
npm install --legacy-peer-deps
```

## 1.3 Machine gates (all must pass before any device time)

```bash
npm run typecheck          # tsc --noEmit — zero errors expected
npm run verify:phase-c     # engines + real SQLite write paths — expect ALL GREEN
npm run verify:phase-d     # spike pure-logic checks — expect ALL GREEN
npx expo export --platform android   # Metro bundle parses; expect exit 0
```

Record the outputs in the defect log (`09-defect-log-template.md`) if anything is not green. **Do not proceed to device testing with a red gate.**

## 1.4 EAS release build (the only artifact that matters)

APK/AAB builds run on Expo's servers and need **your** account — this cannot be done for you:

```bash
npx eas-cli@latest login            # your Expo account
npx eas-cli@latest init             # once — creates/links the EAS project id
npx eas-cli@latest build --platform android --profile production
```

Profiles (`eas.json`): `development` (dev client APK) · `preview` (internal APK) · `production` (autoIncrement, APK). Expected artifacts: `dist/*.apk` link from the EAS dashboard.

Honest notes for the log:
- EAS free quota may gate the production build; the `preview` APK is equally good for the E.7 run.
- The README's ~22 MB bundle-size line is an **estimate** until the release build prints the real one — replace it with the EAS output and the APK file size after the build.

## 1.5 Install on the demo phone

1. Enable **Install from unknown sources** for the browser/file manager.
2. Airplane mode ON.
3. Download the APK (from the EAS link via the phone's browser, or `adb install path/to.apk` over USB with USB debugging on).
4. Launch — expect splash (#2E7D32, RasOi mark) → onboarding.

## 1.6 Device information table (fill in first, every run)

| Field | Value |
|---|---|
| Phone model / RAM | |
| Android version (build number too) | |
| Build profile (preview/production) + commit hash | |
| Free storage before install | |
| Network state during tests (airplane ON?) | |
| Date & time (IST) | |

## 1.7 What "installed" does NOT prove

Install + launch proves the APK exists and the JS bundle loads. It proves **nothing** about: cold-start time, list perf, notifications, haptics, UNDO timing, DB correctness after kill -9. Those are `03-device-test-program.md` and `04-performance-measurement.md`.
