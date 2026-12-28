import { eq } from 'drizzle-orm';

import { DAILY_GOAL_POINTS, DAY_ROLLOVER_HOUR } from '@/config/balance';
import { db } from '@/db/client';
import { companions, taskEvents, tasks, type Companion, type Task } from '@/db/schema';
import { toDayKey } from '@/domain/day';
import { levelFor, pointsByDay, totalXp } from '@/domain/scoring';
import { computeStreak } from '@/domain/streak';
import type { DayKey } from '@/domain/types';
import { SPECIES, stageFor } from '@/game/companion';
import type { TodayWidgetProps } from '@/widgets/today-widget';

interface WidgetInput {
  today: DayKey;
  tasks: Task[];
  dailyPoints: Map<DayKey, number>;
  companion: Companion | undefined;
}

export function todayWidgetProps({
  today,
  tasks,
  dailyPoints,
  companion,
}: WidgetInput): TodayWidgetProps {
  const streak = computeStreak(new Set(dailyPoints.keys()), today);
  const stage = stageFor(levelFor(totalXp(dailyPoints)).level);

  return {
    creature: companion ? SPECIES[companion.species].stages[stage.index] : '🥚',
    streak: streak.current,
    doneToday: streak.doneToday,
    todayPoints: dailyPoints.get(today) ?? 0,
    dailyGoal: DAILY_GOAL_POINTS,
    dueCount: tasks.filter((task) => task.nextDueDay !== null && task.nextDueDay <= today).length,
  };
}

/** Reads the database and updates the widget. Used by the background task, outside React. */
export function refreshTodayWidget() {
  updateTodayWidget(
    todayWidgetProps({
      today: toDayKey(new Date(), DAY_ROLLOVER_HOUR),
      tasks: db.select().from(tasks).where(eq(tasks.active, true)).all(),
      dailyPoints: pointsByDay(db.select().from(taskEvents).all()),
      companion: db.select().from(companions).get(),
    }),
  );
}

/**
 * Pushes fresh data to the home screen widget. The widget module is loaded lazily because it
 * only exists in builds made after the widget was added (not in Expo Go or older builds).
 */
export function updateTodayWidget(props: TodayWidgetProps) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded lazily on purpose
    const { default: TodayWidget } = require('@/widgets/today-widget');
    TodayWidget.updateSnapshot(props);
  } catch (error) {
    console.info('Home screen widget unavailable:', error);
  }
}
