# RasOi — Technical diagrams (FIG 01–16)

Ten-to-twenty high-end technical figures covering the architecture as built — every figure is generated from `scripts/generate-diagrams.py`, grounded in the codebase, and footers the source file(s) it describes. No invented numbers; `(est.)` discipline follows the app.

Colour system (A.5): Kitchen Herb Green `#2E7D32` / Dark Green `#1B5E20` / Warm Turmeric `#F9A825` on warm off-white `#FAFAF5`. Typeface DejaVu Sans. Tossed is grey, never red.

## Index

| FIG | Figure | What it proves | Primary source |
|-----|--------|----------------|----------------|
| 01 | [System context](fig-01-system-context.png) | Every capability lives on one phone; there is no network path by default | `app.json` · `src/lib/ai/aiConfig.ts` |
| 02 | [Module topology](fig-02-module-topology.png) | Screens → stores → pure engines → SQLite; nothing reaches around the layers | `app/` · `src/stores/` · `src/lib/engines/` |
| 03 | [ERD](fig-03-erd.png) | 9 tables, 6 indexes, nullable fields deliberate — the schema is the contract | `lib/database/schema.ts` |
| 04 | [Migration ladder](fig-04-migration-ladder.png) | `user_version` 1→7, one transaction per step, nothing half-migrated | `lib/database/migrations.ts` |
| 05 | [Outcome write](fig-05-outcome-write-sequence.png) | One transaction, visible rollback, no phantom state | `stores/inventoryStore.ts` · `queries.ts` |
| 06 | [Type-to-Add](fig-06-type-to-add-sequence.png) | Debounced search → preview → idempotent add; zero network | `app/(tabs)/add.tsx` · `queries.ts` |
| 07 | [Shelf-life flow](fig-07-shelf-life-flow.png) | Unknown in → unknown out → grey "check before use", never a fabricated date | `engines/shelfLife.ts` |
| 08 | [Recipe scoring](fig-08-recipe-scoring.png) | Deterministic urgency-weighted ranking; weights disclosed on-card | `engines/recipeScoring.ts` |
| 09 | [Impact math](fig-09-impact-math.png) | tossed/partial_used contribute 0; `co2eLow` is always 0.0; denominators named | `engines/impactCalculator.ts` |
| 10 | [Notification pipeline](fig-10-notification-pipeline.png) | ≤1/day, no guilt copy, snoozed excluded, delivery UNVERIFIED on device | `engines/notificationScheduler.ts` |
| 11 | [Cook logging](fig-11-cook-sequence.png) | History first — pantry matches are best-effort and idempotent | `stores/recipeStore.ts` |
| 12 | [State vs persistence](fig-12-state-vs-persistence.png) | Zustand (dies) vs MMKV (prefs) vs SQLite (canonical) — three lifetimes | `src/stores/` · `lib/mmkv.ts` |
| 13 | [Failure matrix](fig-13-failure-matrix.png) | Every failure has a named, visible outcome — nothing is swallowed | stores · `queries.ts` · `_layout.tsx` |
| 14 | [Release pipeline](fig-14-release-pipeline.png) | Source → verify gates → EAS → physical device → submit | `eas.json` · master plan |
| 15 | [AI gate](fig-15-ai-gate.png) | Tier 2 ships dark — flags default false in source, not config | `lib/ai/aiConfig.ts` |
| 16 | [Cold start](fig-16-cold-start-seed.png) | Splash-gated migration, one audited seed, fail loud at boot | `app/_layout.tsx` · `seed.ts` |

## Regenerating

```bash
python3 scripts/generate-diagrams.py
```

Emits SVG masters + PNG rasters into this folder. Requires `cairosvg` (pip) and DejaVu Sans (system). The SVG is the editable master; the PNG is what README/Devpost embed.

## Honesty notes

- Dates and counts shown inside figures describe behaviour and tests as merged on this branch; device-only claims are labelled UNVERIFIED where they belong (notifications, performance).
- Figures 03/04/15 describe the schema and flags as implemented; figure numbers, not film frames: no screenshot in this folder is a fabricated render.
