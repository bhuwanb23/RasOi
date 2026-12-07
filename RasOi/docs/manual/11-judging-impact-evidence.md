# 11 — Mapping RasOi evidence → the judging criterion (Environmental Impact)

Green Shift Hacks publishes ONE criterion: **Environmental Impact — "How clearly the project reduces waste, emissions, resource use, or environmental harm."** The submission must make the causal chain legible in about 90 seconds of reading. This file is the evidence map; every arrow points at something that exists in this repo. Use it to write the story's §2/§5 and the video's middle act — do not improvise beyond it.

## The causal chain the judges must see

household forgets fresh food → spoils → bin (kg, ₹, CO₂e embodied) → **RasOi makes expiry visible at the moment of decision (add) and the moment of action (cook)** → the household uses what it would have binned → waste avoided (hypothesis — labelled as such).

| Link in chain | What RasOi actually does (shipped) | Evidence pointer |
|---|---|---|
| Quantify the problem | UNEP FWIR 2024: ≈78.2 Mt India household food waste (2022), 55 kg/capita/yr, medium confidence | Story §1; cite-only; not measured by us |
| Make expiry visible | Storage-class shelf-life estimates per item, `(est.)` labelled; unknown items show grey "check before use", never a fake date | FIG 07 · `engines/shelfLife.ts` · App screens |
| Prioritise what to use | Use Soon queue ordered by urgency (critical ≤0 d → warning 1–4 d → safe >4 d; frozen parked) | FIG 07 · FIG 02 · Home screen |
| Turn it into dinner | 30 curated recipes ranked by urgency-weighted match (+10/+5/+2/+0.5 per item, −8 missing, −15 repeat; deterministic; score shown on-card) | FIG 08 · `engines/recipeScoring.ts` |
| Close the loop | One-tap outcome logging (used/frozen/tossed/partial), atomic transaction, 5 s UNDO, idempotent re-taps | FIG 05 · `logOutcome` · verify:phase-c green |
| Measure it honestly | Impact screen: items used (of tracked) · value of food cooked `(est.)` · CO₂e **scenario range** `(est.)` with OWID factors, denominators shown, `co2eLow` ALWAYS 0.0 | FIG 09 · Impact dashboard · HOW WE CALCULATE panel in-app |
| Zero new waste of resources | No accounts, no cloud, no server — airplane-mode safe; runs on a ₹10–15k phone | FIG 01 · Test 7 (E7) · airplane-mode video beat |
| No guilt design | Tossed is grey, never red; no shame copy; "When in doubt, discard" stays visible | E.8 audit · Settings Limitations panel |

## What the judges should NOT be told (claims we cannot support)
- "RasOi reduces waste by N%/kg" — unmeasured; no pilot yet.
- "Saves ₹X per month" — banned framing (₹ saved); only "value of food cooked from stock (est.)" exists.
- "Avoids Y kg CO₂" — only a scenario range from published global-mean factors, bounds always shown.
- "Validated with N users" — zero users to date (design docs planned interviews; none run).
- "AI-powered vision" — Mirage spike failed in-house; camera not in this build; Gemini card flagged OFF.

## The honest headline (safe to write verbatim)
"RasOi doesn't claim to have saved a kilogram of food — it makes the household's own food waste **visible, countable, and cookable**, with every number labelled an estimate or an exact count of what they logged. That is the prerequisite for any verified impact claim, and it's what this prototype proves works offline, on a cheap phone, in under two minutes a day."

## Judging-criteria scorecard to self-check before submit
| Criterion question | Our answer strength | Weak point to shore up in the video |
|---|---|---|
| Does it reduce waste? | Mechanism is real and demonstrable | Say the chain out loud; show one full add→cook→log loop |
| Does it reduce emissions? | Scenario math exists, disclosed | Show the Impact screen lingering on `(est.)` range |
| Does it use resources efficiently? | Zero network, zero server, ₹ affordable device | Airplane-mode status bar in frame |
| Is the expected benefit explained? | FWIR 2024 + household locus | One sentence, cited |
| Are limitations acknowledged? | FSSAI outranks; unknowns grey; denominators shown | Settings Limitations shot |
