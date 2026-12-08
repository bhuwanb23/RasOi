# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Indian household cooks are the primary audience; shared-kitchen / student cooks are a secondary audience on the same product. They use RasOi on a mid-range Android phone (₹10–15k class), often one-handed in the kitchen, at the decision moment: "what do I cook before this goes bad?" A working web build exists as a parity surface for development and review.

## Product Purpose

Make expiry actionable: capture what is on hand, see what is about to expire, cook one of 30 curated use-it-up recipes, and log the outcome. Success is a household acting on its own logged food — not a claimed reduction in waste.

## Positioning

RasOi makes the expiry decision visible at the moment of choosing dinner, fully offline, and reports only exact counts or explicitly labelled estimates. No account, no cloud, no server; nothing leaves the phone.

## Operating Context

Kitchen counter, stove, and fridge; short interrupted sessions on a cheap phone; frequently in airplane mode. The demo path is Type-to-Add → Use Soon → Cook This First → "I cooked this!" → Impact. Camera/Mirage and Gemini are flag-gated off and are NOT part of the product story.

## Capabilities and Constraints

- Expo SDK 58 / React Native 0.88 / TypeScript strict / Expo Router; local SQLite is the source of truth, Zustand+MMKV are caches.
- 50 seeded kitchen items, 30 curated recipes; deterministic urgency-weighted recipe scoring (prototype heuristic, not validated).
- Local notifications: at most one daily at-risk alert, snoozes honoured; delivery is UNVERIFIED on a device.
- Offline-first; no network path in the demo. Food-safety wording: "When in doubt, discard." FSSAI use-by dates outrank the app.
- Tamil names are unreviewed and hidden in UI until a reviewer signs off; the brand wordmark is undecided (working title "RasOi").
- Open decisions: final product name, audience priority details, and whether any Tier-2 spike will ever be authorised.

## Brand Commitments

Words and numbers are load-bearing: "value of food cooked from stock (est.)", CO₂e as a 0–100% displacement scenario range with low bound always 0.0, denominators and exclusions always shown. "₹ saved", "km not driven", "validated", safety claims and guilt copy are banned. Tossed is grey, never red. The existing green/turmeric palette and hand-authored pot-and-herb mark are recognizable assets, but the screen composition is being replaced.

## Evidence on Hand

No field users, no measured device performance, no screenshots from a release build, no verified notification delivery, no validated impact claim. Machine gates (typecheck, verify:phase-c, verify:phase-d, Metro exports, expo-doctor) are green. In-house Mirage test failed. UNEP FWIR 2024 (≈78.2 Mt India household food waste, medium confidence) is cite-only context, not product evidence.

## Product Principles

1. Show the decision, not a dashboard of aspirations.
2. Every number is a count of logged rows or a labelled estimate with its denominator.
3. One-handed, interruption-tolerant, and instant offline.
4. Never shame the user; the tossed path stays neutral.
5. Food safety outranks estimates: when in doubt, discard.

## Accessibility & Inclusion

Mid-range Android, TalkBack reachability, largest-font scaling, system "remove animations", and touch targets ≥44 dp are required. Haptics must be fire-and-forget on phones without a motor.
