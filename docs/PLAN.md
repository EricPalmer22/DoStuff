# Gamified Daily Task App: System & Feature Plan

## Context

Eric wants a personal productivity app for his Android phone. It should help him plan and carry out daily tasks, including recurring chores, hobby projects and exercise, and use game mechanics so finishing tasks every day feels rewarding. The game theme isn't decided yet. This plan defines the architecture and core systems so the task engine and the scoring/streak engine can be built now, and whatever game layer we design later plugs on top of them.

Decisions so far:

- **Expo (React Native) + TypeScript**
- **Local-first data on the device**
- **Android**
- **Forgiving streaks** (freezes and grace days, no harsh resets)

The project directory `/Users/eric/DoStuff` is empty (greenfield).

## Research → design principles

- **Streaks work through loss aversion, and their main failure is the break.** A lost streak is a common point where users quit. → Streak freezes you can earn, and a companion that gets sad but never dies.
- **Low daily bars keep streaks alive.** Duolingo found that lowering the bar increased 7-day streak retention by more than 40%. → The streak counts a _minimum_ day ("did at least one task" or "hit a small goal"). A separate, bigger daily goal pays a bonus.
- **Identity beats tallies.** Apps that frame progress as "who you are", like Finch's companion growth, seem to hold users better than raw point counts. This is an opinion, not a study. → The game layer should show cumulative growth, not just a score.
- **Extrinsic rewards can crowd out intrinsic motivation.** → Keep the rewards satisfying but light. Celebrate completion rather than make it feel like a grind.
- **Not every habit is daily.** Ladder uses weekly streaks. → Chores on long intervals must never "break" a daily streak. They show up when due.

## Core systems

### 1. Task system (`src/domain/tasks`)

- **Task (template)**: title, notes, category, effort (`trivial | small | medium | large | epic`), recurrence, active flag.
- **Recurrence types.** The fixed-vs-floating distinction matters:
  - `once` (optional due date)
  - `fixedSchedule`: every N days/weeks/months anchored to a calendar date, or on specific weekdays ("trash every Tuesday")
  - `afterCompletion`: N days/weeks/months after the _last completion_ ("water filter 3 months after I last changed it", "bedding every 2 weeks")
- **Occurrence**: a concrete due instance computed from the template (due date, status `pending | done | skipped`). For each task we store only completions and the next due date. Upcoming occurrences are computed rather than pre-generated.
- **Categories**: user-defined (Household, Hobby, Exercise…). Each has a `kind`:
  - `required`: counts toward "chores done", and leaving it overdue affects the companion's mood
  - `optional`: earns bonus/unique rewards and never penalizes
  - Each category can carry its own reward currency or flavor, to be designed in the game workshop.
- **Today view**: due today, overdue, and optional picks. Actions are **snooze/reschedule** and **skip** (skip resets an `afterCompletion` task without a reward), so chores don't pile up into guilt.
- **Quick-add + full editor** for entering tasks.

### 2. Scoring & progression (`src/domain/scoring`)

- **Event log is the source of truth**: every completion, skip and freeze use is an immutable event. XP, levels, streaks and currency are _derived_ from it, so we can rebalance numbers later without corrupting history.
- Effort → points table (e.g. 5/10/20/40/80), kept in one tunable config file.
- **XP** (permanent progression, levels) vs **coins** (spendable on game items, unlocks and freezes).

### 3. Daily loop & streaks (`src/domain/streak`)

- **Day boundary**: a configurable rollover hour (default 4am), so late-night completions count for "today".
- **Streak day** = meets a minimum (e.g. ≥1 task or ≥10 points).
- **Daily goal** = a bigger points target. Hitting it pays a bonus and earns progress toward a streak freeze.
- **Freezes**: earned (e.g. 1 for every 7-day streak, maximum 2 banked) and used automatically on a missed day.
- Optional later: weekly goals for exercise-type categories.

### 4. Game/meta layer, to be workshopped (`src/game`)

It sits behind a small interface fed by the derived state (`streak`, `todayProgress`, `overdueRequired`, `xp`, `coins`). That way the task engine doesn't depend on which concept we pick. Candidates:

- **Companion** (Finch-style pet or plant): mood follows today's progress and overdue chores, and it grows with your streak.
- **Home/garden builder**: chores restore or upgrade rooms, and hobbies unlock decorations. Each category maps to a part of the world.
- **RPG character**: categories train stats (Household→Constitution, Exercise→Strength, Hobby→Creativity), and gear is bought with coins.

### 5. Notifications (later phase)

`expo-notifications` local scheduled reminders: a morning plan, an evening "streak at risk" nudge, and due-date alerts for long-interval chores.

### 6. Other things to plan

- **Backup/export**: local-only data can be lost with the phone, so JSON export/import comes early. Cloud sync is optional later.
- **Overload control**: a cap or warning when the required tasks due in a day exceed a reasonable effort budget.
- **History/stats**: a calendar heatmap and per-category trends.
- **Android home-screen widget** showing the streak and today's progress, a proven driver of engagement (later).
- **Onboarding**: seed starter categories and let the user enter tasks.

## Tech stack

- Expo (latest SDK), **expo-router** (file-based screens), TypeScript strict
- **expo-sqlite + Drizzle ORM** (typed schema and migrations)
- **State:** Drizzle `useLiveQuery` reads straight from SQLite, which is the single source of truth. `useState` and Context hold small UI and global settings state. No state library. Add one only if a real need comes up (e.g. transient game animation state).
- **date-fns** for date math
- **react-native-reanimated** for game animations (later)
- **Jest** for unit tests of the pure domain logic

## Folder structure

```
src/app/              # expo-router screens (today, tasks, task/[id], stats, settings)
src/domain/           # pure TS, no React: tasks/, recurrence/, scoring/, streak/, types.ts
src/db/               # drizzle schema, migrations, repositories
src/hooks/            # live-query hooks (useTodayTasks, useStreak…) wrapping db reads
src/components/       # reusable UI
src/game/             # game layer (placeholder until designed)
src/config/balance.ts # effort points, goals, freeze rules
```

Keeping the domain logic pure is the main maintainability choice. Recurrence and streak rules can be read and tested without any UI.

## Phased roadmap (⏸ = check-in for code review and style)

0. **Scaffold**: Expo app, TS strict, lint/prettier, Jest, folder skeleton. ⏸ Agree on code style conventions.
1. **Task core**: domain types, recurrence engine and its tests, SQLite schema, task create/edit, Today view, complete/skip/snooze. ⏸
2. **Scoring & streaks**: event log, XP/coins, daily goal, streak and freezes, a simple progress header. ⏸
3. **Game workshop**: pick a concept, then build the minimal game layer on the derived-state interface. ⏸
4. **Notifications + backup/export.** ⏸
5. **Polish**: stats/history, widget, animations, onboarding.

## Verification

- `npx jest`: unit tests on the recurrence edge cases (month ends, `afterCompletion` vs fixed, day-boundary rollover), streak/freeze logic and scoring.
- `npx expo start` → open in **Expo Go on Android**. Manually create a daily, a weekly and an `afterCompletion` task, complete and skip them, and use a debug "advance day" setting to check rollover, streak and freeze behavior.
- Later: an `eas build --profile preview` APK sideloaded onto the phone.

## Status (2026-12-28)

| Phase                                        | Status                                                                           |
| -------------------------------------------- | -------------------------------------------------------------------------------- |
| 0. Scaffold                                  | ✅ Done                                                                          |
| 1. Task core                                 | ✅ Done                                                                          |
| 2. Scoring & streaks                         | ✅ Done                                                                          |
| 3. Game (companion, home, gifts, collection) | ✅ Done, see [GAME.md](GAME.md)                                                  |
| 4. Notifications + backup/export             | ✅ Built. Notifications still to confirm on a real phone                         |
| 5. Polish                                    | ✅ Stats, celebrations, vibration, onboarding, widget. Graphics pass still to do |

Added beyond the original plan: task templates, "times a week" tasks with a weekly bonus, the Self care category (renamed from Exercise), and an EAS development build.

### Still to do

- **Test on a phone:** drag-and-drop, notifications arriving, the widget, backup export and restore, vibrations.
- **Graphics pass** (after a week of real use): real art, and free placement vs. a tile grid for the room.
- **Category management:** add, rename and set required/optional. Unlocks currently match categories by name, so they'll need a sturdier link first.
- **Smaller follow-ups:** a "Weekly target hit! 🎯" celebration, and mapping "Exercise" to "Self care" when restoring old backups.
