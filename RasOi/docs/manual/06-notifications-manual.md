# 06 — Notifications: manual test program

**Delivery on a device has never been verified.** Treat everything below as unproven until you run it. If delivery doesn't work and there's no time to fix it, the honest submission line is "reminders are local and quiet by design; on-device delivery not verified before submission" — do not claim otherwise.

## 6.1 Preconditions
- POST_NOTIFICATIONS is declared in app.json — the permission is asked **lazily** (first schedule attempt), not at install time.
- Build settings: not silenced by Do Not Disturb during the test (DND off, or add the app as an exception temporarily — document which).

## 6.2 Grant path
1. Fresh install (or clear app data). Launch → onboarding → Type-to-Add.
2. Add an item whose expiry is tomorrow (e.g. milk, fridge ~3 d → add with −2 user-reduce? No — keep simple: milk added today is due in ~3 days, NOT ≤1 day. To get a due-tomorrow item: add with quantity and rely on Test-2 items being due in days 1–4 — the daily alert fires only for items due **today/tomorrow** per `getExpiringSoon(≤1 day)`).
   - Practical approach: add coriander with −2 days caution … NO — user-reduce may not make it ≤1 day either. Instead: use the QuickAdd "Adjust?" with −2 and a 1-day item? The seed has no guaranteed 1-day fridge item. Simplest honest route: temporarily seed-test via a debug build, or wait for a real item to cross ≤1 day, or accept that the alert cannot be forced on demand. Document which path you took.
3. When an item first becomes ≤1 day due, the app asks permission on next foreground/refresh. Tap **Allow**.
4. Background the app; foregrounded refresh re-arms schedules.

## 6.3 Deny path
1. Settings → Apps → RasOi → Permissions → Notifications → **Don't allow**.
2. Relaunch → Settings screen: both reminder switches must render **greyed out** with the system-settings note. Tapping them must not crash or re-ask.
3. App fully usable; nothing nags.

## 6.4 What you can verify without waiting a day
- Permission prompt appears exactly once (first lazy ask), not at install, not every launch.
- Settings switches grey out on denial (6.3).
- With a due item present and permission granted: the daily alert is scheduled for the next refresh — confirm via `adb shell dumpsys notification` (look for the app's scheduled notification) — an observable artifact, better than waiting.
- Sunday clear-out: scheduled for Sunday 10:00; verify it appears in the dumpsys scheduled list with the right trigger instant. Copy shows count + names, never guilt language.
- Snooze: add item due ≤1 day → use the snooze action (B.9-style or sheet) → alert must not fire again until `muted_until` passes; `dumpsys notification` list should shrink accordingly.
- ≤1/day: no matter how many items are due, at most one daily reminder is scheduled — count entries in dumpsys.

## 6.5 What you cannot verify quickly
Actual firing of a scheduled notification requires the wall clock to reach the trigger (or a device-clock manipulation — moving the phone's date forward by a day is a legitimate test trick: set date +1 day, relaunch, observe whether the alert fires, then reset the date). If you do the date-shift test, note it in the log — it's valid on-device evidence, but say how it was obtained.

## 6.6 Failure modes to log
Duplicate notifications · alert fires with 0 items due · guilt language in body copy · snooze ignored · scheduling throws (check logcat for expo-notifications errors) · permission re-asked despite OS-level denial. All = Medium except crash = Critical.
