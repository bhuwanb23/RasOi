# F.1 — Demo video script (DRAFT, ≤ 2:00) — needs device recording (Day 4 PM / Day 5)

**Rules from the master plan (binding):** hook → problem → quick-add demo (or spike-passed capture) → the three labelled numbers → vision & limits. Cites FWIR 2024 (verified); **no invented statistics**; license-clean audio (Pixabay) or none; H.264 1080p; airplane mode visible on camera (record during Test 7.10 flow — see `docs/E7-physical-test.md`); one backup take.

Speaker = you (or teammate). Tone: calm kitchen, not pitch-deck. No music bed required — a quiet kitchen sounds like a kitchen.

| Time | Beat | Voiceover (draft) | On-screen |
|---|---|---|---|
| 0:00–0:03 | **Hook** | "Every Indian kitchen throws food it just forgot about." | Cut from a real kitchen still-life: a bowl of coriander, a milk packet |
| 0:03–0:15 | **Problem** | "Household food waste in India is documented and large — UNEP Food Waste Index Report 2024: an estimated 78.2 million tonnes of household food waste in India every year — 55 kilograms per person — the single largest chunk of India's roughly 138 million tonnes of food waste — but nobody tells a family *which* ingredient to use tonight." | Citations as small captions; Airplane-Mode icon visible throughout |
| 0:15–0:35 | **Quick-add demo** | "Add what you bought — type 'tom'. Tomato. Done. No accounts, no cloud; everything stays on this phone." | Type-to-Add flow: type → Tomato → Counter ↔ Fridge toggle → `~10 days (est.)` → "Tomato added ✓" |
| 0:35–0:50 | **Use Soon** | "Milk in fridge: three days. Coriander: four. This is your Use Soon list — the ingredients you'll actually lose first." | Home screen chips: milk, coriander, tomato |
| 0:50–1:05 | **Cook Tonight** | "The app scores thirty curated recipes against tonight's pantry. [Recipe name] uses two ingredients that would otherwise spoil." | Suggestions ranked list → Recipe Detail: "Uses from your pantry" → "You'll also need" |
| 1:05–1:20 | **Log the outcome** | "Cooked it. One tap. Coriander and milk marked used." | Tap "I cooked this! 🎉" → snackbar "Great! Logging as used ✓" → red rows slide out |
| 1:20–1:40 | **The three labelled numbers** | "Three numbers, all labelled. Items used: two of three. Food from stock: about two rupees — labelled an estimate, never a saving. CO₂e: a zero-to-small *scenario range* from published factors — the truth is unknown until you verify on the label." | Impact screen, camera lingers on (est.) suffixes; CO₂e shows `~0.0 – …kg (est.)` |
| 1:40–1:55 | **Method & limits** | "Every estimate says '(est.)'. When in doubt, discard — it's on the screen that matters, in the same size as the number." | Settings → Limitations first bullet, verbatim |
| 1:55–2:00 | **Vision & call to action** | "RasOi — your kitchen, less waste. Estimates, not promises." | Logo/typography, no fake download counts, no fake claims |

## Hard "must nots" for the final video
- No "₹ saved", no "you saved food", no "X kg of CO₂ avoided" — only (est.) figures and labelled ranges.
- No star-rating copy, no "#1 app", no fake user counts, no "studies show" without a printed citation.
- No camera-capture montage (the demo is Type-to-Add; Mirage spike FAILED — camera is not in this build).
- No "safe to eat", "still fresh", "still good" — any hint of it means the take is scrapped.
- Airplane mode must be visibly ON for the whole run (status bar in frame in at least one wide shot — Test 7.10 covers this).

## Facts to verify BEFORE recording (do not ship unverified numbers)
- FWIR 2024 India household estimate — FIXED 7 Dec 2026: UNEP FWIR 2024, ≈78.2 Mt household (2022, 55 kg/capita/yr, medium confidence). Insert with a small caption credit: 'UNEP Food Waste Index Report 2024'. (NABCONS: not verified — do not cite unless you check the source page yourself.)
- NABCONS 2024/2025 household food-waste savings estimate (if cited) with source page.
- OWID / Poore & Nemecek citation (already in README — reuse, don't paraphrase scientists blindly).
- All three impact numbers as the demo build actually computes them (run Test 5/7 first — see `docs/E7-physical-test.md`).

## Deliverable path
`green-shift-hacks/artifacts/demo-rasoi-v1.mp4` (create the folder; H.264, ≤ 2:00, 1080p). Keep the raw take (`demo-rasoi-raw.mp4`) for the backup.
