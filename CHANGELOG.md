# Changelog

All notable project changes are recorded here. The current release is a hackathon-quality 1.0.0 build, not a claim of production validation.

## [1.0.0] — 2026-12-10

### Added

- Offline-first Android product loop: type-to-add, pantry urgency sections, curated recipes, outcome logging, undo, weekly summaries, and impact views.
- SQLite migrations through schema version 7 with transactional seed data and outcome writes.
- 50 seeded kitchen items and 30 curated recipes.
- Optional, explicitly gated camera and Gemini paths.
- EAS production APK and 60-second launch film deliverables.
- Manual QA program covering smoke, physical-device, performance, accessibility, notification, failure-injection, and submission checks.

### Verified

- TypeScript, lint, Phase C, Phase D, migration, and Android export gates are available as project scripts.
- Production EAS artifact: version code 7, 145.3 MB.

### Known limitations

- Physical-device behavior, performance, accessibility, and notification delivery require human verification.
- Shelf-life and price values are estimates; impact values are logged counts and scenarios, not measured avoided waste.
- Tamil names remain unreviewed and the optional Gemini key is extractable from a client bundle.

