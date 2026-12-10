# Contributing to RasOi

Thanks for helping improve RasOi. The project is a small Android-first prototype, so changes should stay focused, explain their evidence, and preserve the product's honesty rules.

## Before you start

1. Read [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md), and the [technical manual](RasOi/docs/manual/README.md).
2. Check existing issues and avoid duplicating active work.
3. Do not add secrets, personal data, generated native folders, or unverified claims.

## Development

```bash
cd RasOi
npm install --legacy-peer-deps
npm run typecheck
npm run lint
npm run verify:phase-c
npm run verify:phase-d
npm run verify:migrations
npm run verify:docs
```

The default product path must continue to work offline. SQLite remains the source of truth; changes to schema or migrations need a migration verification update. Keep estimates labelled and preserve “When in doubt, discard.”

## Pull requests

Describe:

- what changed and why;
- the user flow or schema affected;
- commands and tests run;
- device-only checks that remain unverified;
- any new data source, attribution, permission, or privacy implication.

Keep commits small and avoid unrelated formatting churn. New UI should respect reduced motion, readable contrast, empty/error states, and the existing neutral treatment for tossed outcomes.

## Scope

This repository is provided under the MIT License. Contributions are accepted without a support or response-time commitment. By submitting a contribution, you grant the project permission to use it under the repository's license.

