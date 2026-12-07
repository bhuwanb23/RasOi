# 05 — Accessibility, reduced motion & haptics (manual)

None of this runs in the dev sandbox; all of it is visible in the demo video, so get it right before recording.

## 5.1 TalkBack (Android screen reader)
Enable TalkBack (Settings → Accessibility). Walk: onboarding ×3 → Type-to-Add → add tomato → Pantry → swipe actions (swipe actions via TalkBack: use local-context menu — document what actually works) → Impact → Settings.
Pass: every interactive element is reachable and has a sensible label; no element reads as "button button" or unlabeled. Reading order matches visual order. Fix labels in source (`accessibilityLabel`), not by reordering screens.

## 5.2 Font scaling
Settings → Display → Font size → Largest. Open Type-to-Add, Pantry card, Impact numbers.
Pass: no clipped text, no overlapping rows; numbers wrap or shrink gracefully (the impact tick-up must not overflow the card). If the big-number row wraps into illegibility, log Medium.

## 5.3 Reduced motion (this build's contract)
Settings → Accessibility → **Remove animations** ON. Relaunch. Verify:
- No slide-out row animations; rows disappear instantly (reduced-motion path, not a crash).
- UrgencyChip tone changes are instant, not cross-faded.
- Onboarding dot strip is static (no pulse).
- Impact tick-up shows final values instantly.
- FAB pulse (Type-to-Add) absent — note: FAB exists on Type-to-Add even with camera off.
- Outcome taps still produce snackbars (haptics are not motion — see 5.5).
Turn Remove animations OFF after.

## 5.4 Color & contrast
Urgency chips: critical (#F44336-ish), warning (#FF9800), safe (green), frozen (blue) — all carry dark text per A.5. Verify visually on the phone (not the simulator): each chip readable with sunglasses-off in a normally lit room. Tossed grey is deliberately low-contrast vs white text — note current contrast and accept or log; do not "fix" by making Tossed red (Tossed is never red — binding rule).

## 5.5 Haptics
On a phone WITH a vibration motor: add item (type-to-add success tick), tap Used (success pattern), tap Tossed (neutral light tick — must NOT feel like an error), UNDO (medium). On a phone WITHOUT a motor (or with haptics off): no crash, no ANR — the calls must be fire-and-forget.

## 5.6 Touch targets
Minimum 44×44 dp effective. Specifically: outcome buttons in the swipe panel, UNDO in the snackbar, the ≥/≤ stepper in Add, and the storage toggle. Measure with the layout inspector or estimate from screenshots; anything < 40 dp effective → Medium.

## 5.7 Record results
Same format as every manual file: PASS / FAIL / N-A + one line each + device model. Fold TalkBack findings into the E7 log or defects file — keep one source of truth per defect.
