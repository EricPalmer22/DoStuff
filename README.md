# DoStuff

A gamified daily task app for Android, built with Expo + React Native + TypeScript.
Data stays on the device (SQLite). The full plan is in [docs/PLAN.md](docs/PLAN.md); the short version:

- **Tasks** with recurrence (fixed schedule or "N days after last done"), effort and categories
- **Scoring** derived from an event log, with daily goals and forgiving streaks
- **Game layer** (still being designed) driven by that derived state

## Layout

```
src/app/         screens (expo-router; every file is a route)
src/domain/      pure TypeScript rules: recurrence, scoring, streaks (no React)
src/db/          drizzle schema, migrations, queries
src/hooks/       live-query hooks that read from the db
src/components/  reusable UI
src/game/        game layer
src/config/      tunable numbers (points, goals, freeze rules)
```

## Commands

```bash
npm start            # dev server for the development build
npm test             # unit tests
npm run typecheck
npm run lint
npm run format
```

## Builds and updates

```bash
npx eas-cli@latest build --platform android --profile preview   # standalone APK
npx eas-cli@latest update --channel preview --message "What changed"   # ship JS changes
```

Updates reach installed preview builds the next time the app is opened. They carry JavaScript
only. The runtime version follows the native fingerprint, so after a native change (a new
native package or a config plugin change) an update only reaches builds made after that change:
make a new build first.
