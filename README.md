<p align="center">
  <img src="assets/brand/rasoi-wordmark.svg" alt="RasOi — your kitchen, less waste" width="520">
</p>

# RasOi

> Use it first. Cook what is expiring, see honest numbers, and keep your kitchen data on your phone.

![License: MIT](https://img.shields.io/badge/license-MIT-2E7D32?labelColor=FAFAF5)
![Platform: Android](https://img.shields.io/badge/platform-Android-1D6FA5?labelColor=FAFAF5)
![Offline-first](https://img.shields.io/badge/default%20path-offline--first-2E7D32?labelColor=FAFAF5)
![Expo SDK 58](https://img.shields.io/badge/Expo%20SDK-58-000000?labelColor=FAFAF5&logo=expo)

RasOi is an Android-first, offline-first kitchen companion for Indian homes. Add what you have, see what needs attention, get a recipe from the curated offline set, and log what happened. The app counts only what a household records; it does not claim to measure waste avoided.

## Product loop

`Type-to-Add → Use First → Tonight’s Pick → I cooked this! → Impact`

- **Type-to-Add:** a searchable catalog of 50 seeded kitchen items.
- **Use First:** expiry estimates are clearly marked as estimates; unknown lifetimes stay unknown.
- **Tonight’s Pick:** 30 curated use-it-up recipes ranked by an explainable urgency heuristic.
- **I cooked this!:** records outcomes in SQLite and supports undo.
- **Impact:** shows logged counts, approximate food value, and a 0–100% CO₂e displacement scenario with coverage and exclusions.

## Included

- Native Expo / React Native Android app, version 1.0.0.
- SQLite as the source of truth; Zustand and MMKV for UI state and preferences.
- No account, server, or cloud dependency in the default product path.
- Optional Gemini and camera integrations are gated extras, not requirements for the core experience.
- This is not a food-safety tool. When in doubt, discard.

## Release evidence

The current production APK was built with EAS on 10 Dec 2026: version `1.0.0`, Android version code `7`, and size `145.3 MB` (multi-ABI native libraries dominate the size).

- [Download the EAS APK](https://expo.dev/artifacts/eas/8leA_lpW9cijqaPuDH8ZB-z6PAsxALii0KU49NpF1nU.apk)
- Local artifact reference: `RasOi/rasoi-v1.0.0-production.apk` when present
- [Watch the 60-second launch film](brag-output/brag.mp4) · [poster](brag-output/brag.jpg)

Machine-level release evidence is complete. Physical-device smoke, performance, accessibility, and notification delivery remain human verification gates. See [release evidence](RasOi/docs/release-evidence.md) and the [manual QA program](RasOi/docs/manual/README.md).

## Product visuals

The following assets are checked into the repository and are safe to reference publicly:

<p align="center">
  <img src="brag-output/brag.jpg" alt="RasOi 60-second launch film poster" width="720">
</p>

<p align="center">
  <img src="assets/brand/rasoi-impact-infographic.svg" alt="RasOi impact methodology infographic" width="720">
</p>

<p align="center">
  <img src="RasOi/docs/architecture.svg" alt="RasOi on-device architecture diagram" width="720">
</p>

These are product/brand assets, not physical-device screenshots. Device screenshots remain a human release-build gate and are intentionally not fabricated.

## Run locally

Requirements: Node.js 22.13+ and npm 10+.

```bash
cd RasOi
npm install --legacy-peer-deps
npm run typecheck
npm run lint
npm run verify:phase-c
npm run verify:phase-d
npm run verify:migrations
npx expo start
```

This is a native development build, not an Expo Go project:

```bash
npx expo prebuild --platform android --no-install
npx expo run:android
```

For a distributable APK, use `npx eas-cli@latest build --platform android --profile production`. Expo authentication and build quota belong to the developer's account and are never committed here.

## Architecture

```text
Expo Router screens
        ↓
Zustand stores and UI preferences
        ↓
Pure shelf-life, recipe, impact, and notification engines
        ↓
SQLite migrations, seed data, and outcome history
```

See [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md), [architecture diagrams](RasOi/docs/diagrams/INDEX.md), and the [technical manual](RasOi/docs/manual/README.md).

## Data and honesty

- Shelf-life and retail values are conservative estimates; FSSAI use-by dates outrank this app.
- CO₂e factors are global averages from Poore & Nemecek via Our World in Data, not India-specific measurements.
- “Food cooked from stock (est.)” is not “money saved.”
- Logged outcomes are not proof that food would otherwise have been wasted.
- Tamil seed names remain unreviewed and are not presented as validated copy.
- A Gemini key is extractable from a shipped client bundle; use only a restricted, throwaway key and prefer a server-side proxy for production.

See [NOTICE.md](NOTICE.md) for source and attribution notes.

## Repository map

| Path | Purpose |
|---|---|
| `RasOi/` | Runnable Expo application |
| `RasOi/docs/` | Build, QA, architecture, and evidence documentation |
| `PRODUCT.md` | Product intent and constraints |
| `DESIGN.md` | Visual and interaction system |
| `green-shift-hacks/` | Research, planning, and submission notes |
| `brag-output/` | Final launch-film deliverables |

## Contributing and support

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. Security reports belong in [SECURITY.md](SECURITY.md), and community standards are in [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). This is a small public project; no response-time or support SLA is promised.

## License

RasOi is released under the [MIT License](LICENSE). Third-party data, names, and sources retain their own terms; see [NOTICE.md](NOTICE.md).
