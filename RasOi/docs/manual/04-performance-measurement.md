# 04 — Performance measurement (manual, on the demo phone)

The README/E7 targets are **unverified until measured here**. Record every number; "feels fast" is not a result. Tools: stopwatch (phone clock), `adb` (platform tools), the release build.

## 4.1 Setup
```bash
adb devices                       # phone listed as device, not unauthorized
adb shell getprop ro.build.version.release
PKG=com.rasoi.app
adb shell dumpsys meminfo $PKG | head -20    # peak memory — check "TOTAL PSS"
```

## 4.2 P.1 — cold start
Force-stop: `adb shell am force-stop com.rasoi.app`. Time from icon tap to Home interactive (items visible + scrollable, not merely splash gone). **Target < 3 s.** Repeat 5 times (first run is cold; report each). Note: Metro dev launches lie about this — release build only.

## 4.3 P.2 — Home render with 7 items
Seed exactly the 7-item scenario (tomato, coriander, milk, coconut, chili, + 2 more), `adb shell am force-stop`, relaunch, time icon→Home-items-visible. **Target < 500 ms.** Use the on-screen splash-hide marker if you added one to the build; otherwise stopwatch + 60 fps video frame count.

## 4.4 P.3 — scroll under fling
Add 20 items (fast: repeat adds), Pantry → one hard upward fling through the whole list. Watch for dropped frames. **Target: no visible jank; 60 fps.** No frame-stats tooling is required; record subjective-but-quoted observation + a 10 s screen recording reviewed frame-by-frame if disputed.

## 4.5 P.4 — search latency
Type-to-Add, type `mi` and `cor` character by character. Filtering must feel instant — no perceptible delay between keystroke and list update. **Target: no visible lag.** If the keyboard/list stutters, log Medium + note the device and Android version.

## 4.6 P.5/P.6 — outcome sheet + tap
Open outcome sheet (swipe right, tap a row's outcome area) — interactive in **< 200 ms**. Tap ✅ Used — row visibly exiting within the ≈180 ms animation. Stopwatch granularity is fine; the bar is "feels instant, no dead frames".

## 4.7 P.7 — Impact dashboard
Navigate to Impact after the 5-item log; time until all numbers final (they tick up ≤ 500 ms by design — wait for the tick to complete). **Target < 500 ms after navigation.**

## 4.8 P.8 — Cook Tonight ranking
Home → "See all" → time until ranked list renders. **Target < 300 ms.**

## 4.9 P.9 — peak memory
With the 20-item pantry loaded and after visiting every tab: `adb shell dumpsys meminfo com.rasoi.app` → **TOTAL PSS < 150 MB.** Record the full table. If exceeded, note whether `native heap` or `Java heap` dominates.

## 4.10 P.10 — database size
```bash
adb shell run-as com.rasoi.app ls -la databases/
# release builds are not debuggable; if run-as fails, instead check via:
adb shell pm path com.rasoi.app   # confirm install path only
```
If `run-as` is blocked (expected on non-debuggable release APKs), measure differently: clear app data → add the 7-item seed → the DB file (`expo-sqlite` default: `SQLite/rasoi.db` under app files) — sizes you can't read must be reported as **UNMEASURED**, not estimated. An honest UNMEASURED beats a guessed ≤1 MB.

## 4.11 What to do with the numbers
- Any P-target missed → decide: fix-now (if it sinks the demo) or document in Devpost Limitations + README.
- Paste all ten results into `docs/E7-physical-test.md`'s table AND into the decision log ("latest, NN" after the run).
- The README line "~22 MB APK" must be replaced by the EAS artifact size after the release build.
