# E.8 — Food Safety Audit (code-level pass, 6 Dec 2026; device/human pass pending)

**Why this exists:** a food-safety error disqualifies a submission on "responsible environmental impact" and, worse, can harm a user. **No screen, chip, notification, or recipe text in RasOi may present an estimate as a guarantee, or use the words `safe`/`fresh` about food.**

This file records a **static, code-level audit** (6 Dec 2026). It is NOT a human/sign-off audit — see "Qualified human sign-off" at the bottom. Entries marked *CODE-PASS* were verified by reading the shipped source in this repo; entries marked *DEVICE* can only be closed by running the release build (see `E7-physical-test.md`).

## Rule 1 — Every date is labeled as an estimate

| Location | Required | Result | Evidence |
|---|---|---|---|
| UrgencyChip (all screens) | `(est.)` | CODE-PASS | `UrgencyChip.tsx` — all date tones carry `(est.)`; the `frozen` chip carries none (state, not a date) |
| Scan Results shelf-life (B.4) | `~N days (est.)` | CODE-PASS | `scan-results.tsx` edit-preview line; `ScanResultItem.tsx` row preview |
| Quick-Add Sheet shelf-life (B.6) | `~N days (est.)` | CODE-PASS | `QuickAddSheet.tsx` preview block; `manual-add.tsx` same engine |
| Inventory rows (B.5) | chip with `(est.)` | CODE-PASS | all rows render `UrgencyChip` |
| Inventory footer (B.5) | method link | CODE-PASS | `MethodFooter` in `(tabs)/inventory.tsx` → "See method: Settings → Data Sources" |
| Home Use-Soon chips (B.2) | chip with `(est.)` | CODE-PASS | `(tabs)/index.tsx` renders `UrgencyChip size="sm"` |
| Recipe Detail pantry items (B.8) | `(est.)` per item | CODE-PASS | `recipe/[id].tsx` — `~N days left (est.)` / `use today (est.)` labels |
| Notification text (C.7) | `(est.)` | CODE-PASS (single-item), NOTE (multi-item/Sunday) | `notificationContent.ts` single-item body: `Use today (est.) — tap to see recipes`. Multi-item and Sunday bodies carry no date claim, so Rule 1 does not apply; left unchanged deliberately |
| Impact Dashboard ₹ + CO₂e (B.10) | `(est.)` | CODE-PASS | `impact.tsx` — every ₹/CO₂e line carries `(est.)` |

## Rule 2 — Shelf-life is never a safety guarantee

| Location | Required | Result |
|---|---|---|
| Settings → Data sources (B.12) — Shelf-life section | "Conservative estimates, not food safety guarantees." | CODE-PASS |
| Settings → Limitations (B.12) | first bullet contains "When in doubt, discard." | CODE-PASS (first bullet reads "Shelf-life figures are not food safety guarantees. **When in doubt, discard.**" — phrase verbatim, does not stand alone as its own bullet; acceptable, noted) |
| Impact Dashboard → How We Calculate | always visible | CODE-PASS (rendered unconditionally — never behind a toggle) |
| Inventory footer (B.5) | links to Data Sources | CODE-PASS |
| Onboarding slide 3 footer (B.1) | "Estimates only" | CODE-PASS — verbatim: `Estimates only · method explained in Settings` |
| Home → This Week teaser (B.2) | "Estimates" + settings pointer | CODE-PASS — `Estimates · method in Settings →` |

## Rule 3 — No sensory checks or health advice

Whole-source greps (case-insensitive): `smell` 0 hits · `taste` 0 hits · `still good` 0 · `still edible` 0 · `still safe` 0 · `safe to eat` 0 · `fresh` 0 user-visible hits (the only matches are developer-facing comments/illusions like "fresh install") · **failure to invent nutrition advice**: none. The word **"fresh"** and **"safe"** do not appear as food assertions anywhere user-visible. Result: CODE-PASS.

Note: `_layout.tsx` error fallback says "Your items are safe —" (about data, not food). Left intentionally; the rule targets food claims.

Pantry filter chip renamed **"Safe" → "Looking good"** (E.8 fix, 6 Dec) — the bucket label no longer asserts food safety.

## Rule 4 — Storage tips are practical, not safety claims

Seed tips (`foodItems.ts`): "Wrap in damp cloth, store in container" · "Wrap in paper towel, airtight container" · "Paper bag in fridge" · "Wrap in paper, store in crisper" · "Keep at back of fridge, not in door". None carry a duration guarantee, "%", or the word safe/fresh. Multiplier copy (`QuickAddSheet`): "×N applied (est.) — a rough kitchen heuristic, not a measurement." (verbatim). Settings discloses the same. Result: CODE-PASS.

## Rule 5 — OCR dates (D.4, if it ever passes) are informational

`isOCREnabled()=false`; no OCR-date display exists anywhere in this build; nothing to audit. **N/A for this release.** If D.4 passes later, the spec mandates: `Expiry: … (from package)` + `Verify on the actual label.` and OCR must never override manual entry — out of scope until the flag is flipped by an explicit decision.

## Rule 6 — Tossed is never discouraged

| Requirement | Result | Evidence |
|---|---|---|
| Grey `#F5F5F5`, never red | CODE-PASS | `InventoryItem.tsx` outcomeButton Tossed bg `#F5F5F5`; `OutcomeLogger.tsx` CELLS tossed bg `#F5F5F5`; `weekly-summary.tsx` tossed row text `#757575` |
| Spec copy "No worries either way. This just helps track your kitchen." | CODE-PASS | `OutcomeLogger.tsx` verbatim |
| No "Why did you toss it?" follow-up | CODE-PASS | no such prompt exists anywhere |
| Tossed appears only in denominator; no ₹ / CO₂e claim | CODE-PASS | `impactCalculator.ts` — `rupeeValue=0`, `co2eValue=0` for tossed/partial_used; UI never renders a ₹/CO₂e for a tossed item (no such code path); the single "wasted" mention is the honest CO₂e high-bound explainer, not a guilt claim |
| No "you wasted ₹X" anywhere | CODE-PASS | grep `wasted` = 1 hit, inside the methodology explainer ("High = it would all have been wasted. The truth is unknown.") — required honest disclosure, not a judgment |

## Checklist (24 items) — static pass 6 Dec 2026

- [x] 1. Every UrgencyChip carries `(est.)` — CODE-PASS
- [x] 2. Quick-Add Sheet shelf-life carries `(est.)` — CODE-PASS
- [x] 3. Scan Results shelf-life carries `(est.)` — CODE-PASS
- [x] 4. Inventory footer links to Data Sources — CODE-PASS
- [x] 5. Home impact teaser says "Estimates" + settings link — CODE-PASS
- [x] 6. Impact Dashboard ₹/CO₂e numbers carry `(est.)` — CODE-PASS
- [x] 7. "How we calculate" visible (never collapsed) — CODE-PASS
- [x] 8. Settings → Limitations first bullet contains "When in doubt, discard." — CODE-PASS
- [x] 9. Settings → Data sources "not food safety guarantees" — CODE-PASS
- [x] 10. Onboarding slide 3 footer "Estimates only" — CODE-PASS
- [x] 11. No screen uses "safe" about food — CODE-PASS (1 fix applied: Pantry filter label)
- [x] 12. No screen uses "fresh" about food — CODE-PASS
- [x] 13. No screen says "still good" / "still edible" — CODE-PASS
- [x] 14. No screen suggests sensory checks — CODE-PASS
- [x] 15. Tossed button grey — CODE-PASS
- [x] 16. Tossed has no follow-up question — CODE-PASS
- [x] 17. Tossed shows no wasted ₹/CO₂e — CODE-PASS
- [x] 18. Storage tips are practical — CODE-PASS
- [x] 19. Notification text carries `(est.)` — CODE-PASS (single-item body; multi/Sunday carry no date claim)
- [x] 20. Recipe Detail source line accurate — CODE-PASS (`Source: RasOi curated recipe`; AI never routes here)
- [x] 21. AI-generated recipes say "not verified by a chef" — CODE-PASS (`suggestions.tsx` ×: card header, AI result meta, error state; plus Settings disclaimer)
- [x] 22. OCR dates say "Verify on the actual label" — N/A (OCR disabled, no OCR UI in this build)
- [x] 23. README Limitations matches app copy — CODE-PASS (README: estimates, not guarantees; India-specific factors absent; "not live prices"; 50-item cap)
- [x] 24. Devpost does not make safety claims — CODE-PASS for the repo's submission materials (`docs/10-devpost-submission-template.md`, `04-submission-requirements.md`, `08-submission-checklist.md` — zero hits); the final story text is still to be written before submission and must be re-checked then

## What this static pass does NOT close

- **On-screen rendering under real layout** — e.g. does the `(est.)` text truncate on the ₹10–15k screen? → device test only (`E7-physical-test.md`, Tests 4–6).
- **Human misreading** — a second person (teammate/family) reading the app for anything misreadable as a guarantee. If none is available, the spec's fallback applies to date-bearing copy: the phrase **"estimate only — when in doubt, discard"** replaces `(est.)` in chips/footers. Not applied now (would churn all date copy); apply on human reviewer's say-so or before submission.
- **Qualified human sign-off** — *Audited by:* ______ · *Date:* ______ · *Result:* ALL PASS / ISSUES FOUND (list). Until those three lines are filled, this audit reads **CODE-PASS PENDING DEVICE + HUMAN**.

## Display-precision formatters (E.8 spec) — wired

`src/lib/utils/formatters.ts`: `formatCO2e` (0 → `0.0`; <0.1 → 2 dp; <10 → 1 dp; else integer) and `formatRupees` (0 → `0`; <1 → `<1`; <100 → integer; <₹10,000 → en-IN grouping; ≥₹10,000 → lakh scaling). Wired everywhere CO₂e/₹ renders: impact dashboard, home teaser, weekly summary, inventory snackbar estimate, outcome-logger snackbar. CO₂e low bound remains **0.0** everywhere — the formatter never invents a non-zero low bound.
