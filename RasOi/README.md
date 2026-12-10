# RasOi app

RasOi is an Android-first, offline-first kitchen companion. The runnable Expo project lives in this directory; the canonical project overview is the [repository README](../README.md).

## Development

Requirements: Node.js 22.13+ and npm 10+.

```bash
npm install --legacy-peer-deps
npm run typecheck
npm run lint
npm run verify:phase-c
npm run verify:phase-d
npm run verify:migrations
npx expo start
```

RasOi is a native development build and cannot run in Expo Go. Use `npx expo prebuild --platform android --no-install` followed by `npx expo run:android`, or build an APK with `npx eas-cli@latest build --platform android --profile production`.

## Documentation

- [Technical manual](docs/manual/README.md)
- [Release evidence](docs/release-evidence.md)
- [Physical-device test](docs/E7-physical-test.md)
- [Architecture diagrams](docs/diagrams/INDEX.md)
- [Product brief](../PRODUCT.md)
- [Design system](../DESIGN.md)

The app is MIT-licensed; see [LICENSE](LICENSE). Contributions, vulnerability reports, and community expectations are documented at [../CONTRIBUTING.md](../CONTRIBUTING.md), [../SECURITY.md](../SECURITY.md), and [../CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md).
