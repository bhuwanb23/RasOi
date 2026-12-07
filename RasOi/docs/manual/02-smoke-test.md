# 02 — Five-minute smoke test (run this before anything else)

Run on the **release/preview APK**, airplane mode ON. If any row fails, stop and open a defect (`09-defect-log-template.md`) — do not continue to the full script.

| # | Step | Pass condition | ✓/✗ |
|---|---|---|---|
| S1 | Cold launch from icon | Splash → onboarding appears; no white flash > 2 s | |
| S2 | Swipe through onboarding → CTA | CTA "Add Your First Item" → Type-to-Add | |
| S3 | Type `tom` → tap Tomato card | Preview shows Counter ~3 d / Fridge ~10 d toggle | |
| S4 | Tap add | Snackbar "Tomato added ✓"; row visible in pantry | |
| S5 | Home → Use Soon area shows tomato (or "All clear for now" if not due — tomato ~3 d counter is NOT due today, this is correct) | No crash; section renders | |
| S6 | Pantry → swipe right on tomato → ✅ Used | Snackbar with ₹/CO₂e `(est.)` labels + UNDO | |
| S7 | Impact tab | Three labelled numbers render; CO₂e low bound `0.0`; "(est.)" suffixes present | |
| S8 | Kill app → reopen | Home renders with persisted state (tomato gone after step 6), no crash | |
| S9 | Settings → Data Sources | Poore & Nemecek citation + limitations list visible | |

**Pass = 9/9.** Anything less is a release blocker; classify with the severity rules in `09`.
